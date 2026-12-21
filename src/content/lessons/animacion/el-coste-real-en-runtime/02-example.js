import lottie from "lottie-web";

const animacion = lottie.loadAnimation({
  container: document.querySelector("#caja"),
  renderer: "svg",
  loop: true,
  autoplay: true,
  path: "/animaciones/hero.json",
});

// enterFrame se dispara justo antes de que el reproductor dibuje el fotograma.
animacion.addEventListener("enterFrame", () => performance.mark("lottie-inicio"));

// El trabajo del reproductor termina antes de que el navegador componga,
// asi que cerramos la medida al principio del siguiente rAF.
function cerrar() {
  performance.mark("lottie-fin");
  try {
    performance.measure("lottie", "lottie-inicio", "lottie-fin");
  } catch {}
  requestAnimationFrame(cerrar);
}
requestAnimationFrame(cerrar);

// Resumen cada 5 segundos.
setInterval(() => {
  const medidas = performance.getEntriesByName("lottie", "measure");
  if (!medidas.length) return;
  const tiempos = medidas.map((m) => m.duration).sort((a, b) => a - b);
  const p = (q) => tiempos[Math.floor(tiempos.length * q)].toFixed(2);
  console.log(`lottie ms/frame  mediana ${p(0.5)}  p95 ${p(0.95)}  max ${tiempos.at(-1).toFixed(2)}`);
  performance.clearMeasures("lottie");
}, 5000);
