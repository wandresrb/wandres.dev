requestAnimationFrame((ts) => {
  console.log(ts, document.timeline.currentTime, ts === document.timeline.currentTime);
  console.log(performance.now());   // mayor: es la hora real, no la del frame
});
