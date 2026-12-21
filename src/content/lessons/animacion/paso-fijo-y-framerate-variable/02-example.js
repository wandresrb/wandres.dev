const DT_MAX = 1 / 20;      // 50 ms; nunca simulamos un paso mayor

function frame(ts) {
  if (anterior === null) anterior = ts;
  const dt = Math.min((ts - anterior) / 1000, DT_MAX);
  anterior = ts;
  // ...
}
