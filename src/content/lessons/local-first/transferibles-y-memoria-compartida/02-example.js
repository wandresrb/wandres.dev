const buf = new ArrayBuffer(256 * 1024 * 1024);   // un cuarto de giga
worker.postMessage({ tipo: 'analizar', buf }, [buf]);
// forma equivalente y mas legible:
// worker.postMessage({ tipo: 'analizar', buf }, { transfer: [buf] });

buf.byteLength;          // 0: ya no es tuyo
new Uint8Array(buf)[0];  // TypeError: el buffer esta desprendido
