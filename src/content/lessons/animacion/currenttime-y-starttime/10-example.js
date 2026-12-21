const animaciones = [...document.querySelectorAll('.barra')].map((el) =>
  el.animate(
    { transform: ['scaleY(0.3)', 'scaleY(1)', 'scaleY(0.3)'] },
    { duration: 1200, iterations: Infinity, easing: 'ease-in-out' }
  )
);

await Promise.all(animaciones.map((a) => a.ready));

const ancla = animaciones[0].startTime;
animaciones.forEach((a, i) => { a.startTime = ancla - i * 150; });
