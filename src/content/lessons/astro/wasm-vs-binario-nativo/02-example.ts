// modelo mental de la era WASM: instanciar el modulo y hablarle
const wasm = await WebAssembly.instantiate(bytesDelWasm, imports);
// cada llamada cruza la frontera JS <-> WASM llevando y trayendo texto
const resultado = wasm.exports.transform(fuenteSerializada);
