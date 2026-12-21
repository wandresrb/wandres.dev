const porOrigen = new Map();
for (const r of performance.getEntriesByType('resource')) {
  if (r.initiatorType !== 'script') continue;
  const origen = new URL(r.name).origin;
  if (origen === location.origin) continue;
  const actual = porOrigen.get(origen) ?? { kb: 0, n: 0 };
  actual.kb += r.transferSize / 1024;
  actual.n++;
  porOrigen.set(origen, actual);
}
console.table(Object.fromEntries(
  [...porOrigen].sort((a, b) => b[1].kb - a[1].kb).map(([k, v]) => [k, { KB: Math.round(v.kb), peticiones: v.n }])
));
