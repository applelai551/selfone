import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

/**
 * 放宽 @nsringo/weatherkit 的 WK3 vtable 严格校验。
 *
 * Apple 会向 WK3 FlatBuffer 表追加新字段，而协议模型未同步时会命中
 * `Unrecognized WK3 fields; preserve product`，导致 currentWeather /
 * forecastDaily / forecastHourly 整产品被放弃、替换失效。
 * FlatBuffers 的字段追加只会在 vtable 末尾新增槽位，按已知字段索引读取
 * 仍是安全的，因此忽略多余槽位即可。
 *
 * 脚本幂等：依赖未安装 / 已打过补丁 / 补丁点不匹配时均安全退出，不阻塞安装。
 */
const STRICT =
    'if((a-4)/2>e.length)throw new RangeError("Unrecognized WK3 fields; preserve product");';
const TOLERANT =
    'if((a-4)/2>e.length&&!0===false)throw new RangeError("Unrecognized WK3 fields; preserve product");';

const require = createRequire(import.meta.url);

let entry;
try {
    entry = require.resolve("@nsringo/weatherkit");
} catch {
    console.log("[patch-wk3] @nsringo/weatherkit 未安装，跳过");
    process.exit(0);
}

if (!existsSync(entry)) {
    console.log(`[patch-wk3] 未找到 ${entry}，跳过`);
    process.exit(0);
}

const source = readFileSync(entry, "utf8");
if (source.includes(TOLERANT)) {
    console.log("[patch-wk3] 已打过补丁，跳过");
    process.exit(0);
}
if (!source.includes(STRICT)) {
    console.warn("[patch-wk3] 未匹配到目标校验，依赖版本可能已变化，请人工复核");
    process.exit(0);
}

writeFileSync(entry, source.replace(STRICT, TOLERANT));
console.log("[patch-wk3] 已放宽 WK3 vtable 校验（容忍追加字段）");
