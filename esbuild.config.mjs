import esbuild from "esbuild";
import process from "process";
import builtins from "builtin-modules";
import fs from "fs";
import zlib from "zlib";

const prod = process.argv[2] === "production";

// Concept search's ONNX WebAssembly engine is embedded in main.js (gzipped) rather than fetched from a CDN.
const wasmGz = "src/assets/wasm/ort-wasm-simd.wasm.gz";
if (!fs.existsSync(wasmGz)) {
  fs.mkdirSync("src/assets/wasm", { recursive: true });
  fs.writeFileSync(wasmGz, zlib.gzipSync(fs.readFileSync("node_modules/@xenova/transformers/dist/ort-wasm-simd.wasm"), { level: 9 }));
}

await esbuild.build({
  banner: { js: "/* ScriptureScribe Obsidian Plugin */" },
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: [
    "obsidian","electron",
    "@codemirror/autocomplete","@codemirror/collab","@codemirror/commands",
    "@codemirror/language","@codemirror/lint","@codemirror/search",
    "@codemirror/state","@codemirror/view",
    "@lezer/common","@lezer/highlight","@lezer/lr",
  ],
  loader: { ".html": "text", ".md": "text", ".gz": "binary" },
  format: "cjs",
  target: "es2020",
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  minify: prod,
  pure: prod ? ["console.debug"] : [],
  define: {
    "import.meta.url": "import.meta.url",
  },
  outfile: "main.js",
}).catch(() => process.exit(1));
