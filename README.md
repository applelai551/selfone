# selfone

个人维护的 Loon 插件集合：天气（iRingo WeatherKit selfone 分支）与中国移动净化/签到模块。以下链接均为 `raw.githubusercontent.com` 直链，可直接用于 Loon 引用或订阅。

## Loon 插件订阅

| 插件 | 版本 | 说明 | Loon 订阅直链 |
| --- | --- | --- | --- |
| 🌤 iRingo WeatherKit (selfone) | `4.0.0-beta4-selfone.19` | 天气数据源替换、iOS 27.3 WK3 修复、未来一小时降水与通知修复 | [iRingo.WeatherKit.selfone.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/iRingo.WeatherKit.selfone.lpx) |
| 中国移动 · 净化与签到 | `1.3.4+loon.2` | 中国移动 App 去广告净化 + 每日多账号自动签到 | [cmcc.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/cmcc.lpx) |

## 天气模块（selfone 版本修复内容）

| 功能 | 说明 | 源码直链 |
| --- | --- | --- |
| 天气数据源替换 | 按配置用彩云、和风或 WeatherKit 替换 Apple 原始数据（当前天气、预报、下一小时降水、预警、空气质量） | [Response.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/process/Response.mjs) |
| WK3 全产品处理 | v3 接口按 WK3 Schema/Codec 编解码并替换；未选或解码失败的产品保留 Apple 原始数据 | [WeatherKit3.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/class/WeatherKit3.mjs) |
| WK3 追加字段容错 | 安装时打补丁放宽协议包对 Apple 追加字段的报错，避免整产品被保留导致替换失效 | [patch-wk3-tolerance.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/scripts/patch-wk3-tolerance.mjs) |
| WK3 字段归一化 | `conditionCode` 标量转数组、`windDirection` 取整并夹在 0–360、降水量/降雪量转 `{expected,minimum,maximum}`、metadata 时间截断、经纬度字符串转数字 | [normalizeWK3WeatherProduct.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/function/normalizeWK3WeatherProduct.mjs) |
| 空气质量归属对齐 | airQuality metadata 经纬度与归属链接改写为主请求坐标，修正网格取整偏移 | [ColorfulClouds.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/class/ColorfulClouds.mjs) |
| 数据源图标跟随 | 图标跟随替换后的数据源；仅当前天气与预警显示；同一数据源只保留一个图标 | [Response.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/process/Response.mjs) |
| 下一小时分钟窗口 | 分钟数组限制在 60 分钟内，与 `forecastEnd` 保持一致 | [ColorfulClouds.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/class/ColorfulClouds.mjs) |
| 持续降水边界与走向 | 整小时持续降水时给 `CONSTANT` 条件写入窗口结束 `endTime`，起止 condition 取首/末分钟真实强度 | [ForecastNextHour.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/class/ForecastNextHour.mjs) |
| 弱降雪条件修复 | v3 放行 `FLURRIES`/`POSSIBLE_FLURRIES`，v2 降级为 `SNOW`；修复降雪时条件被过滤、未来一小时降水图不显示的问题 | [ForecastNextHour.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/class/ForecastNextHour.mjs) |
| 缓存验证头清理 | 响应被改写后移除陈旧的 `content-length`/`etag` 等验证头并写入 `Cache-Control: no-store` | [Response.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/process/Response.mjs) |
| 通知修复 | 兼容 `binary-body-mode` 下 gzip/deflate 的 v3 JSON；无降水数据时合成空 `forecastNextHour` 保留通知能力位 | [Response.mjs](https://raw.githubusercontent.com/applelai551/selfone/main/weather/src/process/Response.mjs) |
| 通知通道地图透传 | 已回退“复用 hk 通道向 `severeWeatherNotificationChannels` 注入 cn”的方案，通道地图恢复原样透传 | [iRingo.WeatherKit.selfone.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/iRingo.WeatherKit.selfone.lpx) |

脚本直链（插件内已引用）：

- 响应脚本：[response.bundle.js](https://raw.githubusercontent.com/applelai551/selfone/v4.0.0-beta4-selfone.19/weather/dist/response.bundle.js)
- 请求脚本：[request.bundle.js](https://raw.githubusercontent.com/applelai551/selfone/v4.0.0-beta4-selfone.19/weather/dist/request.bundle.js)

## 中国移动模块（Loon 移植版）

| 功能 | 说明 | 脚本直链 |
| --- | --- | --- |
| 去广告净化 | 拦截开屏/首页/我的页等广告与推广接口，可按开关隐藏首页顶部「爱家/网龄/手机/附近厅/AI 尝鲜/政企」与底部 AI/视频入口 | [cmcc-ad-clean.js](https://raw.githubusercontent.com/applelai551/selfone/main/cmcc/cmcc-ad-clean.js) |
| App 内净化设置 | 「我的 → 我的服务 → 净化设置」页面，支持开关与账号管理（App 内保存优先） | [cmcc-ad-clean.js](https://raw.githubusercontent.com/applelai551/selfone/main/cmcc/cmcc-ad-clean.js) |
| 每日多账号签到 | 每天 8:05 自动执行多账号签到，带 CK 抓包开关 | [cmcc_sign.js](https://raw.githubusercontent.com/applelai551/selfone/main/cmcc/cmcc_sign.js) |
| startInit 兼容修复 | 规避可莉/墨鱼等第三方插件对 `startInit` 的 request reject（改写为显式 `:443`），并清空 `startInit` 顶层广告字段 | [cmcc.lpx](https://raw.githubusercontent.com/applelai551/selfone/main/loon/cmcc.lpx) |

## 仓库结构

| 目录 | 说明 |
| --- | --- |
| `weather/` | 天气插件源码、测试、构建产物 |
| `loon/` | Loon 插件产物（`.lpx`） |
| `cmcc/` | 中国移动模块脚本与 Surge 原版模块 |

## 源仓库鸣谢

- 天气：感谢 [NSRingo/WeatherKit](https://github.com/NSRingo/WeatherKit) 及 [VirgilClyne](https://github.com/VirgilClyne)、[WordlessEcho](https://github.com/WordlessEcho)、[001ProMax](https://github.com/001ProMax)、[hhh2210](https://github.com/hhh2210) 等上游作者与贡献者
- 中国移动：感谢 [Tag36/Surge](https://github.com/Tag36/Surge)、[ZenmoFeiShi/Qx](https://github.com/ZenmoFeiShi/Qx)、[ccyykk666](https://github.com/ccyykk666) 的原版模块与脚本
