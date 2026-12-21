// Devuelve el peor tiempo de fotograma durante una accion.
async function peorFotograma(accion, ms = 2000) {
  const tiempos = [];
  let anterior = null;
  const listo = new Promise((r) => setTimeout(r, ms));

  const paso = (t) => {
    if (anterior !== null) tiempos.push(t - anterior);
    anterior = t;
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);

  await accion();
  await listo;
  return Math.max(...tiempos);
}
