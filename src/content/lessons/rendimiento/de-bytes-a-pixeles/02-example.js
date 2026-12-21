const nav = performance.getEntriesByType('navigation')[0];
const fcp = performance.getEntriesByName('first-contentful-paint')[0];

console.table({
  ttfb:              Math.round(nav.responseStart),
  finDeDescargaHtml: Math.round(nav.responseEnd),
  domInteractive:    Math.round(nav.domInteractive),
  fcp:               Math.round(fcp?.startTime ?? 0),
  huecoRespuestaAFcp: Math.round((fcp?.startTime ?? 0) - nav.responseEnd),
});
