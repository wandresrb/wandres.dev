function rehacer() {
  tl.time(0).clear();
  tl.from('.celda', {
    scale: 0,
    autoAlpha: 0,
    duration: 0.5,
    stagger: { amount: 1, grid: 'auto', from: 'center' },
  });
}
