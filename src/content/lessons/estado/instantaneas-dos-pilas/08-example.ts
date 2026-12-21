const LIMITE = 50

function acotar<T>(h: Historial<T>): Historial<T> {
  return h.pasado.length <= LIMITE
    ? h
    : { ...h, pasado: h.pasado.slice(h.pasado.length - LIMITE) }
}
