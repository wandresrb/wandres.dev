function frame(ts) {
  if (debeDispararse(ts)) {
    const a = chispa.animate({ opacity: [1, 0], scale: [0.5, 2] }, { duration: 400 });
    a.ready.then(() => { a.startTime = ts; });    // anclada al instante de este frame
  }
  requestAnimationFrame(frame);
}
