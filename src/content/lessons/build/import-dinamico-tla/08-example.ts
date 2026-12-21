// hash.ts
const wasm = await WebAssembly.instantiateStreaming(fetch("/hash.wasm"));
export const hash = wasm.instance.exports.hash;
