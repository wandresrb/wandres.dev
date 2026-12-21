// Orden real en que arrancaron las peticiones.
performance.getEntriesByType('resource')
  .sort((a, b) => a.startTime - b.startTime)
  .slice(0, 20)
  .forEach((r, i) => {
    console.log(
      String(i + 1).padStart(2),
      String(Math.round(r.startTime)).padStart(5) + 'ms',
      r.initiatorType.padEnd(8),
      r.name.split('/').pop().slice(0, 45),
    );
  });
