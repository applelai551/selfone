# selfone

基于上游 [NSRingo/WeatherKit](https://github.com/NSRingo/WeatherKit) 的 Loon 插件分支，修复 iOS 27.3 下天气数据替换、未来一小时降水与通知相关问题。

- 当前版本：`v4.0.0-beta4-selfone.19`
- Loon 插件：[loon/iRingo.WeatherKit.selfone.lpx](https://github.com/applelai551/selfone/blob/main/loon/iRingo.WeatherKit.selfone.lpx)
- 上游使用指南：<https://NSRingo.github.io/guide/Weather/weather-kit>
- 上游协议模型：[WK3.Weather.fbs](https://github.com/NSRingo/apple.WeatherKit/blob/v1.2.0/WK3.Weather.fbs)

## 仓库结构

| 目录 | 说明 |
| --- | --- |
| `weather/` | 天气插件源码、测试、构建产物与上游文档 |
| `loon/` | Loon 插件产物（`.lpx`），含天气与中国移动模块 |
| `cmcc/` | 中国移动净化与签到模块源码 |

## 功能与修复一览

| 功能 | 功能注释 | 引用链接 |
| --- | --- | --- |
| 天气数据源替换 | 按 `Weather.Provider` / `NextHour.Provider` / `WeatherAlerts.Provider` / 空气质量数据源，用彩云、和风或 WeatherKit 替换 Apple 原始数据 | [上游仓库](https://github.com/NSRingo/WeatherKit) · [使用指南](https://NSRingo.github.io/guide/Weather/weather-kit) |
| WK3 全产品处理 | v3 接口按 WK3 Schema/Codec 编解码当前天气、逐日/逐小时预报、下一小时降水、预警与空气质量；未选或解码失败的产品保留 Apple 原始数据 | [WeatherKit3.mjs](https://github.com/applelai551/selfone/blob/main/weather/src/class/WeatherKit3.mjs) · [Response.mjs](https://github.com/applelai551/selfone/blob/main/weather/src/process/Response.mjs) |
| WK3 追加字段容错 | 通过 postinstall 幂等补丁放宽协议包对 Apple 追加字段的报错，避免产品被整包保留导致替换失效 | [patch-wk3-tolerance.mjs](https://github.com/applelai551/selfone/blob/main/weather/scripts/patch-wk3-tolerance.mjs) · [10dd223](https://github.com/applelai551/selfone/commit/10dd223) |
| WK3 字段归一化 | 将 `conditionCode` 标量转数组、`windDirection` 取整并夹在 0–360、降水量/降雪量数值转 `{expected,minimum,maximum}`、metadata 时间截断、经纬度字符串转数字 | [normalizeWK3WeatherProduct.mjs](https://github.com/applelai551/selfone/blob/main/weather/src/function/normalizeWK3WeatherProduct.mjs) · [328afe4](https://github.com/applelai551/selfone/commit/328afe4) |
| 空气质量归属坐标对齐 | 把 airQuality metadata 经纬度与和风归属链接改写为主请求坐标，修正 Apple 网格取整与归属页偏移 | [7a1aecc](https://github.com/applelai551/selfone/commit/7a1aecc) · [11386e3](https://github.com/applelai551/selfone/commit/11386e3) |
| 数据源图标跟随 | 天气产品图标跟随替换后的数据源；仅当前天气与预警显示；同一数据源只保留一个图标 | [772e453](https://github.com/applelai551/selfone/commit/772e453) · [e3925ed](https://github.com/applelai551/selfone/commit/e3925ed) · [83338d0](https://github.com/applelai551/selfone/commit/83338d0) |
| 下一小时分钟窗口 | 下一小时降水分钟数组限制在 60 分钟内，与 `forecastEnd` 保持一致 | [8a80b10](https://github.com/applelai551/selfone/commit/8a80b10) |
| 持续降水窗口边界与走向 | 整小时持续降水时给 `CONSTANT` 条件写入窗口结束 `endTime`，起止 condition 取首/末分钟真实强度，避免误报“停止下雨” | [0a894a2](https://github.com/applelai551/selfone/commit/0a894a2) · [76d7d96](https://github.com/applelai551/selfone/commit/76d7d96) · [1d85dba](https://github.com/applelai551/selfone/commit/1d85dba) |
| 弱降雪条件修复 | 按协议版本选 `ConditionType` 白名单：v3 放行 `FLURRIES` / `POSSIBLE_FLURRIES`，v2 降级为 `SNOW`；修复降雪时条件被过滤、未来一小时降水图不显示的问题 | [b7b7bb9](https://github.com/applelai551/selfone/commit/b7b7bb9) · [ForecastNextHour.mjs](https://github.com/applelai551/selfone/blob/main/weather/src/class/ForecastNextHour.mjs) |
| 缓存验证头清理 | 二进制/JSON 响应被改写后移除 `content-length`、`etag` 等陈旧验证头并写入 `Cache-Control: no-store` | [d3c896b](https://github.com/applelai551/selfone/commit/d3c896b) |
| 通知修复：gzip v3 JSON 解码 | 兼容 Loon `binary-body-mode` 下的 `Uint8Array` 与 gzip/deflate 压缩体，优先 `$utils.ungzip`，回退内置 pako | [6d7e75c](https://github.com/applelai551/selfone/commit/6d7e75c) · [1642a0d](https://github.com/applelai551/selfone/commit/1642a0d) |
| 通知修复：空骨架补建 | 供应商无降水数据时仍合成空的 `forecastNextHour`，保留 iOS 27.3 的降水通知能力位 | [29b2fde](https://github.com/applelai551/selfone/commit/29b2fde) |
| 回退 CN 通知通道注入 | 移除复用 hk 通道向 `severeWeatherNotificationChannels` 注入 cn 的逻辑、配置与 Loon 规则，通道地图恢复原样透传 | [b7b7bb9](https://github.com/applelai551/selfone/commit/b7b7bb9) · 上游反馈 [#97](https://github.com/NSRingo/WeatherKit/issues/97) / [#98](https://github.com/NSRingo/WeatherKit/issues/98) |
| 构建入口修复 | rollup 改为按 Node 模块解析定位被 hoist 到仓库根 `node_modules` 且打过补丁的 `@nsringo/weatherkit` 入口 | [rollup.config.mjs](https://github.com/applelai551/selfone/blob/main/weather/rollup.config.mjs) · [b7b7bb9](https://github.com/applelai551/selfone/commit/b7b7bb9) |
| Loon 插件产物与路径 | 插件位于 `loon/`，脚本指向 tag 下 `weather/dist/` 并带 `?v=` 缓存参数 | [iRingo.WeatherKit.selfone.lpx](https://github.com/applelai551/selfone/blob/main/loon/iRingo.WeatherKit.selfone.lpx) · [25533d4](https://github.com/applelai551/selfone/commit/25533d4) |
