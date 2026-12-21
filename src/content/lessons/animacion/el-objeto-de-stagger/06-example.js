// Doce elementos en tres filas de cuatro.
gsap.from('.celda', {
  scale: 0,
  autoAlpha: 0,
  duration: 0.5,
  stagger: {
    amount: 1,
    grid: [3, 4],       // [filas, columnas]
    from: 'center',
  },
});
