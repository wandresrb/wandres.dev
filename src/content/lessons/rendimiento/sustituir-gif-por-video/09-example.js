performance.getEntriesByType('resource')
  .filter(r => r.name.endsWith('.gif') && r.transferSize > 50_000)
  .sort((a, b) => b.transferSize - a.transferSize)
  .forEach(r => console.log((r.transferSize / 1024).toFixed(0) + ' KB', r.name));
