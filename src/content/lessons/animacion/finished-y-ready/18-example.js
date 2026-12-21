async function encadenarSolapado(a, b, solape) {
  await a.ready;
  const finA = a.effect.getComputedTiming().endTime;
  b.pause();
  await b.ready;
  b.startTime = a.startTime + finA - solape;
  b.playbackRate = 1;
  b.play();
}
