import { fileURLToPath } from "node:url";
import alias from "@rollup/plugin-alias";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import pkg from "./package.json" with { type: "json" };

// 依赖可能安装在仓库根 node_modules（workspace hoist），按 Node 解析结果定位打过补丁的 dist 入口
const weatherkitEntry = fileURLToPath(import.meta.resolve("@nsringo/weatherkit"));

export default [
    {
        input: "./src/request.js",
        output: {
            file: "./dist/request.bundle.js",
            format: "es",
            banner: chunk => `console.log('Date: ${new Date().toLocaleString("zh-CN", { timeZone: "PRC" })}');\nconsole.log('Version: ${pkg.version}');\nconsole.log('${chunk.fileName}');\nconsole.log('${pkg.displayName}');\n/* ${pkg.homepage} */`,
        },
        plugins: [
            alias({
                entries: [
                    {
                        find: "@nsringo/weatherkit",
                        replacement: weatherkitEntry,
                    },
                ],
            }),
            nodeResolve(),
            terser(),
        ],
    },
    {
        input: "./src/response.js",
        output: {
            file: "./dist/response.bundle.js",
            format: "es",
            banner: chunk => `console.log('Date: ${new Date().toLocaleString("zh-CN", { timeZone: "PRC" })}');\nconsole.log('Version: ${pkg.version}');\nconsole.log('${chunk.fileName}');\nconsole.log('${pkg.displayName}');\n/* ${pkg.homepage} */`,
        },
        plugins: [
            alias({
                entries: [
                    {
                        find: "@nsringo/weatherkit",
                        replacement: weatherkitEntry,
                    },
                ],
            }),
            nodeResolve(),
            terser(),
        ],
    },
];
