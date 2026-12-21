const scripts = performance.getEntriesByType('resource')
  .filter(r => r.initiatorType === 'script');
for (const s of scripts) {
  console.log(s.name.split('/').pop(), {
    kbTransferidos: Math.round(s.transferSize / 1024),
    kbDescomprimidos: Math.round(s.decodedBodySize / 1024),
    msDescarga: Math.round(s.responseEnd - s.requestStart),
  });
}
