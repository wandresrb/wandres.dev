const compartido = new SharedArrayBuffer(1024 * 1024 * 4);
const vista = new Float32Array(compartido);
trabajador.postMessage({ compartido });     // sin lista de transferibles: se comparte
// La vista sigue siendo valida aqui, y el worker ve los mismos bytes
