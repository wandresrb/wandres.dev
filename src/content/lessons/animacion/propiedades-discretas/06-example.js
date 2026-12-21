// Registra el instante de cada cambio observable durante la transicion.
const panel = document.querySelector('.panel');
const t0 = performance.now();

const obs = new MutationObserver(() => {
  console.log(
    Math.round(performance.now() - t0),
    'ms  display =', getComputedStyle(panel).display,
    ' opacity =', getComputedStyle(panel).opacity
  );
});

// El cambio de display no muta atributos, asi que hay que muestrear.
const id = setInterval(() => {
  const s = getComputedStyle(panel);
  console.log(Math.round(performance.now() - t0), s.display, s.opacity);
}, 50);

setTimeout(() => { clearInterval(id); obs.disconnect(); }, 600);
