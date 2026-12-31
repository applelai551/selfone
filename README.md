# selfone

个人维护的 Loon 插件：天气（iRingo WeatherKit selfone 分支）、中国移动净化/签到模块、猫眼去广告（合并版）、得物去广告（移植版）与淘宝去广告（移植版）。

## 插件与修复说明

| 模块 | 版本 | Loon 订阅直链 | 对比原版修复/增强 |
| --- | --- | --- | --- |
| 🌤 iRingo WeatherKit (selfone) | `4.0.0-beta4-selfone.19` | [iRingo.WeatherKit.selfone.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/iRingo.WeatherKit.selfone.lpx) | ① iOS 27.3 下 v3 接口全产品按 WK3 编解码替换，并放宽 Apple 追加字段报错，避免原版整包保留导致替换不生效；② WK3 字段归一化（`conditionCode`、`windDirection`、降水量/降雪量、metadata 时间、经纬度）避免解码失败；③ 空气质量经纬度与归属链接对齐主请求坐标；④ 数据源图标跟随替换后的数据源并去重；⑤ 下一小时降水：分钟限制 60 分钟、持续降水写入窗口结束时间与真实强度走向、弱降雪 `POSSIBLE_FLURRIES` 不再被过滤（修复降雪不显示降水图）；⑥ 改写响应后清理陈旧缓存验证头；⑦ 通知修复：兼容 gzip v3 JSON、无降水数据时合成空 `forecastNextHour` 保留通知能力位（已回退复用 hk 通道注入 cn 的方案） |
| 中国移动 · 净化与签到 | `1.3.4+loon.3` | [cmcc.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/cmcc.lpx) | ① 由原版 Surge 模块移植为 Loon 版（规则、脚本、参数与 App 内设置页对齐）；② 规避可莉/墨鱼等第三方插件对 `startInit` 的 request reject（改写为显式 `:443`），并清空 `startInit` 顶层广告字段；③ 保留去广告净化、首页/底部入口开关、App 内「净化设置」；|
| 🎬 猫眼去广告（selfone 合并版） | `2.0.1` | [maoyan.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/maoyan.lpx) | 合并上游 xingjiu29/Maoyan 与 selfone 补充净化，单个插件自维护：① 保留上游全部规则/重写/脚本（首页/演出页/搜索页/我的页/电影详情页净化、Tunnel 降级、Shark 配置降级、广告配置净化）；② 首页默认隐藏「必看演出/密室玩乐」「景点门票」「爆款周边」「透屏广告」楼层，金刚位过滤「省钱月卡/爆款周边」，清空待映列表 `recommendAds` 推广位与预约卡/播报站；③ 演出页清空 `goldenAds` 金刚位广告、「天天神券」楼层、「早鸟/特惠」促销楼层；④ 移除 Ocean 广告索引中的 `movie` 配置；⑤ 针对猫眼 9.85.0 验证通过 |
| 👟 得物去广告（selfone 移植版） | `1.0.0` | [poizon.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/poizon.lpx) | 移植上游 xingjiu29/Poizon 全部规则/重写/脚本（我的页/探索页/得物页/购买页/搜索/订单页净化），并新增「我的」页保留开关：① `keepWallet` 保留「钱包」；② `keepSell` 保留「出售」（卖家入口）；③ `keepCoupon` 保留「省钱神券」。三项默认打开即保留，关闭后按原版移除 |
| 🛒 淘宝去广告（selfone 移植版） | `1.0.3` | [taobao.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/taobao.lpx) | 移植上游 xingjiu29/Taobao 的 Argument/Rewrite/Script/MITM 全部内容（首页/我的/搜索/商详/下单/闪购/菜鸟/订单等净化与全部开关）；**`[Rule]` 中「阿里 IP 段 + TCP 443 非 HTTPS」拦截仅保留 `59.82.0.0/16`、`203.119.0.0/16` 两段**（淘宝需被拦下回落可 MITM 的 HTTPS），去掉 `106.11.0.0/16`、`140.205.0.0/16` 两段（会误杀闲鱼图片上传）；其余 QUIC（含 IP 段）拦截、域名级降级、DIRECT 与广告域名 REJECT 均与上游一致；脚本由 selfone 仓库托管（`taobao/taobao.js`） |

## 图标库

仓库自带 Loon 图标库 [icons/iconset.json](https://raw.githubusercontent.com/applelai551/selfone/main/icons/iconset.json)，可一键导入 Loon，插件头部 `#!icon` 均指向本库图标：

- Loon 一键导入：`https://www.nsloon.com/openloon/import?iconset=https://raw.githubusercontent.com/applelai551/selfone/main/icons/iconset.json`

| 图标 | 文件 | 对应插件 |
| --- | --- | --- |
| 猫眼 | [maoyan.png](https://raw.githubusercontent.com/applelai551/selfone/main/icons/maoyan.png) | `loon/maoyan.lpx` |
| 中国移动 | [cmcc.png](https://raw.githubusercontent.com/applelai551/selfone/main/icons/cmcc.png) | `loon/cmcc.lpx` |
| 天气 | [weatherkit.png](https://raw.githubusercontent.com/applelai551/selfone/main/icons/weatherkit.png) | `loon/iRingo.WeatherKit.selfone.lpx` |
| 得物 | [dewu.jpg](https://raw.githubusercontent.com/applelai551/selfone/main/icons/dewu.jpg) | `loon/poizon.lpx` |
| 淘宝 | [taobao.png](https://raw.githubusercontent.com/applelai551/selfone/main/icons/taobao.png) | `loon/taobao.lpx` |

图标来源：猫眼图标取自 [lige47/lige_icon](https://github.com/lige47/lige_icon)（离歌图标库），中国移动图标取自 [MaYIHEI/pin](https://github.com/MaYIHEI/pin)，天气图标取自 Apple WeatherKit 官方图标。仅用于个人插件展示，版权归各原厂所有。

## 仓库结构

| 目录 | 说明 |
| --- | --- |
| `weather/` | 天气插件源码、测试、构建产物 |
| `loon/` | Loon 插件产物（`.lpx`） |
| `cmcc/` | 中国移动模块脚本与 Surge 原版模块 |
| `maoyan/` | 猫眼去广告合并版脚本源码（上游 Maoyan.js + selfone 补充分支） |
| `poizon/` | 得物去广告移植版脚本源码（上游 Poizon.js + 保留开关） |
| `taobao/` | 淘宝去广告移植版脚本源码（上游 Taobao.js） |
| `icons/` | selfone 插件图标库（`iconset.json` + 插件图标 PNG） |

## 源仓库鸣谢

- 天气：感谢 [NSRingo/WeatherKit](https://github.com/NSRingo/WeatherKit) 及 [VirgilClyne](https://github.com/VirgilClyne)、[WordlessEcho](https://github.com/WordlessEcho)、[001ProMax](https://github.com/001ProMax)、[hhh2210](https://github.com/hhh2210) 等上游作者与贡献者
- 中国移动：感谢 [Tag36/Surge](https://github.com/Tag36/Surge)、[ZenmoFeiShi/Qx](https://github.com/ZenmoFeiShi/Qx)、[ccyykk666](https://github.com/ccyykk666) 的原版模块与脚本
- 猫眼：感谢 [xingjiu29/Maoyan](https://github.com/xingjiu29/Maoyan)（杏九）的上游脚本与规则，合并版在其基础上补充 selfone 净化逻辑
- 得物：感谢 [xingjiu29/Poizon](https://github.com/xingjiu29/Poizon)（杏九）的上游脚本与规则，移植版在其基础上新增保留开关
- 淘宝：感谢 [xingjiu29/Taobao](https://github.com/xingjiu29/Taobao)（杏九）的上游脚本与规则，移植版移除了上游 `[Rule]` 段
