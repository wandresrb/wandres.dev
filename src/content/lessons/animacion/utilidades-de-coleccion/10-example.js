// Los del centro a escala 0.5, los de los bordes a 3.
gsap.to('.celda', {
  scale: gsap.utils.distribute({
    base: 0.5,
    amount: 2.5,
    from: 'center',
  }),
  duration: 0.8,
});
