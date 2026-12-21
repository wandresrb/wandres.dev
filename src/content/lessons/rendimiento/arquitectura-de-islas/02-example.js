// tienda-carrito.js
const suscriptores = new Set();
let estado = { unidades: 0, total: 0 };

export function leer() {
  return estado;
}

export function escribir(parcial) {
  estado = { ...estado, ...parcial };
  for (const notificar of suscriptores) notificar(estado);
}

export function suscribir(notificar) {
  suscriptores.add(notificar);
  notificar(estado);                       // valor inicial inmediato
  return () => suscriptores.delete(notificar);
}
