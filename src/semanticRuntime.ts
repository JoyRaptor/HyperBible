import { pipeline, env } from "@xenova/transformers";
import { gunzipSync } from "fflate";
// The ONNX WebAssembly engine ships inside main.js (gzipped by esbuild.config.mjs), so concept
// search never loads code from the network. Only the model weights are fetched, once, from Hugging Face.
import ortWasmGz from "./assets/wasm/ort-wasm-simd.wasm.gz";

let wasmUrl = "";

/** Loaded only for an explicit concept search (this module is bundled lazily). */
export async function createEmbeddingPipeline(): Promise<any> {
  const backends = (env as any).backends;
  if (backends?.onnx) {
    backends.onnx.logLevel = "error";
    if (backends.onnx.wasm) {
      if (!wasmUrl) {
        const wasm = gunzipSync(ortWasmGz);
        wasmUrl = URL.createObjectURL(new Blob([wasm], { type: "application/wasm" }));
      }
      backends.onnx.wasm.proxy = false;
      backends.onnx.wasm.numThreads = 1;
      backends.onnx.wasm.simd = true;
      backends.onnx.wasm.wasmPaths = { "ort-wasm-simd.wasm": wasmUrl };
    }
  }
  return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {quantized: true});
}
