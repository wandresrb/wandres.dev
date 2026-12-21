// Frecuencia efectiva de refresco, medida sobre 60 fotogramas.
let t0, n = 0;
function medir(t) {
  if (n === 0) t0 = t;
  if (++n < 60) return requestAnimationFrame(medir);
  console.log('Hz efectivos:', Math.round(59_000 / (t - t0)));
}
requestAnimationFrame(medir);
