async function entrarYSalir(el) {
  await el.animate({ opacity: [0, 1], transform: ['scale(0.9)', 'scale(1)'] },
    { duration: 240, easing: 'ease-out', fill: 'both' }).finished;

  await new Promise((r) => setTimeout(r, 1500));

  await el.animate({ opacity: [1, 0] },
    { duration: 200, easing: 'ease-in', fill: 'both' }).finished;

  el.remove();
}
