for (const r of performance.getEntriesByType('resource')) {
  if (r.initiatorType !== 'script') continue;
  const deCache = r.transferSize === 0 && r.decodedBodySize > 0;
  console.log(r.name.split('/').pop(), deCache ? 'de cache' : 'de red');
}
