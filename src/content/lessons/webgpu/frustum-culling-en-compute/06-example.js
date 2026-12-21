// Una mat4 de WebGPU se almacena por columnas: el elemento de fila j
// y columna i esta en m[i * 4 + j].
function filas(m) {
  return [0, 1, 2, 3].map((j) => [m[j], m[4 + j], m[8 + j], m[12 + j]]);
}

function normalizar(p) {
  const k = 1 / Math.hypot(p[0], p[1], p[2]);
  return [p[0] * k, p[1] * k, p[2] * k, p[3] * k];
}

const suma  = (a, b) => a.map((v, i) => v + b[i]);
const resta = (a, b) => a.map((v, i) => v - b[i]);

// Devuelve los seis planos normalizados, con las normales hacia dentro.
export function planosFrustum(viewProj) {
  const [f0, f1, f2, f3] = filas(viewProj);
  return [
    normalizar(suma(f3, f0)),    // izquierda
    normalizar(resta(f3, f0)),   // derecha
    normalizar(suma(f3, f1)),    // abajo
    normalizar(resta(f3, f1)),   // arriba
    normalizar(f2),              // cerca, con z de 0 a 1
    normalizar(resta(f3, f2)),   // lejos
  ];
}

const datos = new Float32Array(planosFrustum(viewProj).flat()); // 24 floats
device.queue.writeBuffer(bufferPlanos, 0, datos);
