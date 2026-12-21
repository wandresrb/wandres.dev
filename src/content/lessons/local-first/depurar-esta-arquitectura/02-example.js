// Un instante comparable entre contextos distintos
const ahora = () => performance.timeOrigin + performance.now();

function trazar(evento, traza, extra) {
  const linea = { t: ahora(), ctx: CONTEXTO, pestana: ID_PESTANA, traza, evento, ...extra };
  anillo.push(linea);                 // buffer circular local, siempre
  if (DEPURACION) canalTrazas.postMessage(linea);   // vista unificada, opcional
}
