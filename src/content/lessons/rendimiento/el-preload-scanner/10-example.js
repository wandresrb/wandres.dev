performance.getEntriesByType('resource')
  .filter((r) => r.initiatorType === 'css' || r.initiatorType === 'script')
  .map((r) => ({
    recurso: r.name.split('/').pop().slice(0, 40),
    iniciador: r.initiatorType,
    inicio: Math.round(r.startTime),
  }))
  .forEach((x) => console.log(x));
