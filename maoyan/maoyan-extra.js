// 猫眼去广告 · 补充增强（selfone）
// 针对猫眼 9.85.0，补充上游 xingjiu29/Maoyan 未覆盖的接口与字段
// 由 loon/maoyan-extra.lpx 以 http-response 脚本方式调用

(function () {
  var DEFAULTS = {
    homeExtraFloors: true,
    homeTopPromo: true,
    homeWishPromo: true,
    homeReservationAd: true,
    showGoldenAds: true,
    showCouponFloor: true,
    showCalendarPromo: true,
    oceanMovieConfig: true
  };

  // 各脚本行 argument=[{...}] 的参数顺序（当 Loon 以数组形式传入时按 URL 对应）
  var HOME_KEYS = ["homeExtraFloors", "homeTopPromo", "homeWishPromo", "homeReservationAd"];
  var SHOW_KEYS = ["showGoldenAds", "showCouponFloor", "showCalendarPromo"];
  var OCEAN_KEYS = ["oceanMovieConfig"];

  function toBool(v, fallback) {
    if (v === undefined || v === null) return fallback;
    var s = String(v).trim();
    if (!s || s.indexOf("{{{") >= 0) return fallback;
    var low = s.toLowerCase();
    if (low === "true" || low === "1" || low === "yes" || low === "on") return true;
    if (low === "false" || low === "0" || low === "no" || low === "off") return false;
    return fallback;
  }

  function keysForUrl(url) {
    if (/\/\/api\.maoyan\.com\//.test(url)) return HOME_KEYS;
    if (/\/\/yanchu\.maoyan\.com\//.test(url)) return SHOW_KEYS;
    if (/\/\/s3plus\.meituan\.net\//.test(url)) return OCEAN_KEYS;
    return HOME_KEYS;
  }

  function parseArgs(url) {
    var cfg = {};
    Object.keys(DEFAULTS).forEach(function (k) { cfg[k] = DEFAULTS[k]; });

    function apply(k, v) {
      if (k in cfg) cfg[k] = toBool(v, cfg[k]);
    }
    function applyList(list, keys) {
      if (!Array.isArray(list)) return;
      list.forEach(function (v, i) {
        if (keys[i]) apply(keys[i], v);
      });
    }

    try {
      var raw = (typeof $argument !== "undefined" && $argument !== null) ? $argument : null;
      if (Array.isArray(raw)) {
        applyList(raw, keysForUrl(url));
      } else if (raw && typeof raw === "object") {
        Object.keys(raw).forEach(function (k) { apply(k, raw[k]); });
      } else if (typeof raw === "string" && raw) {
        var s = raw.trim();
        if (s.charAt(0) === "[") {
          try { applyList(JSON.parse(s), keysForUrl(url)); } catch (e) {}
        } else if (s.charAt(0) === "{") {
          try {
            var o = JSON.parse(s);
            Object.keys(o).forEach(function (k) { apply(k, o[k]); });
          } catch (e) {}
        } else {
          s.split("&").forEach(function (pair) {
            var eq = pair.indexOf("=");
            if (eq <= 0) return;
            var k = pair.slice(0, eq).trim();
            var v = pair.slice(eq + 1).trim();
            try { v = decodeURIComponent(v); } catch (e) {}
            apply(k, v);
          });
        }
      }
    } catch (e) {}
    return cfg;
  }

  function done(obj) {
    $done({ body: JSON.stringify(obj) });
  }

  var url = String(($request && $request.url) || "");
  var body = $response && $response.body;
  if (!body || typeof body !== "string") { $done({}); return; }

  var json;
  try { json = JSON.parse(body); } catch (e) { $done({}); return; }
  if (!json || typeof json !== "object") { $done({}); return; }

  var cfg = parseArgs(url);
  var data = json.data;

  // 1. 首页楼层：本插件接管该 URL（Loon 同 URL 只跑首个命中的脚本），
  //    需同时完成上游的「透屏广告(floor 8)」「爆款周边(floor 13)」清理，
  //    并补充移除「必看演出/密室玩乐(floor 10)」「景点门票(floor 9)」
  if (/\/sns\/common\/feed\/channel\/type\.json/.test(url)) {
    if (Array.isArray(data)) {
      data.forEach(function (ch) {
        if (!ch || typeof ch !== "object") return;
        ch.advertisementId = 0;
        if (Array.isArray(ch.floors)) {
          ch.floors = ch.floors.filter(function (f) {
            if (!f || typeof f !== "object") return false;
            var name = String(f.floorName || "");
            if (f.floorId === 8 || name.indexOf("广告") >= 0) return false;
            if (f.floorId === 13 || name.indexOf("爆款周边") >= 0) return false;
            if (cfg.homeExtraFloors) {
              if (f.floorId === 10 || name.indexOf("必看演出") >= 0) return false;
              if (f.floorId === 9 || name.indexOf("景点门票") >= 0) return false;
            }
            return true;
          });
        }
      });
    }
    done(json); return;
  }

  // 2. 首页顶部金刚位：同步上游清空 oldTop/oldBottom/newBottom，
  //    并过滤 newTop 中的「省钱月卡」「爆款周边」营销入口（保留分类入口）
  if (/\/operation\/v[23]\/queryAd\.json/.test(url)) {
    if (data && typeof data === "object" && !Array.isArray(data)) {
      if ("oldTop" in data) data.oldTop = null;
      if ("oldBottom" in data) data.oldBottom = null;
      if ("newBottom" in data) data.newBottom = null;
      if (cfg.homeTopPromo) {
        var top = data.newTop;
        if (top && Array.isArray(top.ads)) {
          top.ads = top.ads.filter(function (ad) {
            if (!ad || typeof ad !== "object") return false;
            var title = "";
            if (Array.isArray(ad.materialItems)) {
              ad.materialItems.forEach(function (it) {
                if (!it || typeof it !== "object") return;
                if (it.code === "mainTitle" || it.code === "title") title += String(it.value != null ? it.value : (it.text != null ? it.text : ""));
              });
            }
            return !/省钱月卡|爆款周边/.test(title);
          });
        }
      }
    }
    done(json); return;
  }

  // 3. 首页待映列表推广位 recommendAds
  if (/\/mmdb\/movie\/v1\/list\/wish\/order\/coming\.json/.test(url)) {
    if (cfg.homeWishPromo && data && typeof data === "object" && !Array.isArray(data)) {
      if (Array.isArray(data.recommendAds)) data.recommendAds = [];
    }
    done(json); return;
  }

  // 4. 首页预约卡/爆款周边/抢票播报站（与上游重叠，保持幂等）
  if (/\/operation\/reservation\/list\.json/.test(url)) {
    if (cfg.homeReservationAd && data && typeof data === "object" && !Array.isArray(data)) {
      if ("discountAd" in data) data.discountAd = null;
      if ("showBroadcastStation" in data) data.showBroadcastStation = null;
    }
    done(json); return;
  }

  // 5. 演出页金刚位广告 goldenAds（上游保留了金刚位，这里清空）
  if (/yanchu\.maoyan\.com\/myshow\/ajax\/ad\/detail/.test(url)) {
    if (data && typeof data === "object" && !Array.isArray(data)) {
      if (Array.isArray(data.middleBannerAds)) data.middleBannerAds = [];
      if (Array.isArray(data.recommendAds)) data.recommendAds = [];
      if (cfg.showGoldenAds && Array.isArray(data.goldenAds)) data.goldenAds = [];
    }
    done(json); return;
  }

  // 6. 演出页「天天神券」楼层（保留演出日历 calendarModuleVO）
  if (/yanchu\.maoyan\.com\/my\/ianvs\/dailyCouponGroup\/floor/.test(url)) {
    if (cfg.showCouponFloor && data && typeof data === "object" && !Array.isArray(data) && "dailyCouponGroupVO" in data) {
      data.dailyCouponGroupVO = null;
    }
    done(json); return;
  }

  // 7. 演出页「早鸟」「特惠」促销楼层
  if (/yanchu\.maoyan\.com\/my\/ianvs\/calendarFloor\/(earlyBird|specialOffer)/.test(url)) {
    if (cfg.showCalendarPromo && Array.isArray(data)) json.data = [];
    done(json); return;
  }

  // 8. Ocean 广告索引：移除猫眼(movie)项，阻断 Ocean 广告配置下发
  if (/s3plus\.meituan\.net\/ocean-blk-index\/index\/blk_conf_71\.json/.test(url)) {
    if (cfg.oceanMovieConfig && json && typeof json === "object" && !Array.isArray(json) && "movie" in json) {
      delete json.movie;
    }
    done(json); return;
  }

  $done({});
})();
