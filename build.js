const { build } = require("esbuild");

build({
  entryPoints: ["./src/index.ts"],
  bundle: true,
  minify: true,
  sourcemap: true,
  platform: "node",          // 🟢 ضروري جداً لإخبار esbuild أن الكود سيعمل على Node.js
  format: "cjs",             // 🟢 إجبار esbuild على إخراج الكود بصيغة CommonJS
  outfile: "./dist/index.js",
  resolveExtensions: [".ts", ".tsx", ".js", ".json"],
}).catch(() => process.exit(1));