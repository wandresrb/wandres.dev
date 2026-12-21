performance.getEntriesByType('resource')
  .filter((r) => r.workerStart > 0)
  .forEach((r) => console.log(
    new URL(r.name).pathname,
    'arranque del worker', Math.round(r.fetchStart - r.workerStart),
    'total', Math.round(r.responseEnd - r.startTime)
  ));
