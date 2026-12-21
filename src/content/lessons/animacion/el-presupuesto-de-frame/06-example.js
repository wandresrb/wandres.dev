function medirCadencia(ms = 3000) {
  const intervalos = [];
  let anterior = null;
  const inicio = performance.now();

  function paso(t) {
    if (anterior !== null) intervalos.push(t - anterior);
    anterior = t;
    if (t - inicio < ms) requestAnimationFrame(paso);
    else informar(intervalos);
  }
  requestAnimationFrame(paso);
}

function informar(intervalos) {
  const periodo = Math.min(...intervalos);
  const perdidos = intervalos.filter((d) => d > periodo * 1.5).length;
  const orden = [...intervalos].sort((a, b) => a - b);
  console.log(
    `periodo ~${periodo.toFixed(1)} ms  perdidos ${perdidos}/${intervalos.length}` +
    `  p95 ${orden[Math.floor(orden.length * 0.95)].toFixed(1)} ms`
  );
}
