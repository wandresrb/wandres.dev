const desdeCache = performance.getEntriesByType('resource')
  .filter((r) => r.transferSize === 0 && r.decodedBodySize > 0)
  .map((r) => r.name);

console.log('servidos desde cache:', desdeCache.length);
