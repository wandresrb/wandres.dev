// Que tareas largas hubo antes del LCP.
const largas = [];
new PerformanceObserver((l) => largas.push(...l.getEntries()))
  .observe({ type: 'longtask', buffered: true });

new PerformanceObserver((l) => {
  const e = l.getEntries();
  const lcp = e[e.length - 1].startTime;
  const antes = largas.filter((t) => t.startTime < lcp);
  console.log('tareas largas antes del LCP:', antes.length,
    '| total', Math.round(antes.reduce((s, t) => s + t.duration, 0)) + 'ms');
  antes.forEach((t) => console.log('  ', Math.round(t.startTime) + 'ms',
    Math.round(t.duration) + 'ms', t.attribution[0]?.containerType || ''));
}).observe({ type: 'largest-contentful-paint', buffered: true });
