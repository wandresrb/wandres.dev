// Cliente: promesas pendientes indexadas por identificador de operacion
const pendientes = new Map();

function pedir(operacion) {
  const idOp = operacion.idOp ?? crypto.randomUUID();   // estable entre reintentos
  return new Promise((resolve, reject) => {
    pendientes.set(idOp, { resolve, reject, operacion });
    puertoAlLider.postMessage({ ...operacion, idOp, epoca: epocaConocida });
  });
}

function alRecibir(respuesta) {
  const p = pendientes.get(respuesta.idOp);
  if (!p) return;                       // duplicado tardio: ignorar
  pendientes.delete(respuesta.idOp);
  respuesta.error ? p.reject(respuesta.error) : p.resolve(respuesta.dato);
}
