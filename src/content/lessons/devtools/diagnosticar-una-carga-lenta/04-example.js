// Peticiones repetidas y reparto por dominio
(() => {
  const r = performance.getEntriesByType('resource');
  const cuenta = {}, porDominio = {};
  for (const e of r) {
    const limpia = e.name.split('?')[0];
    cuenta[limpia] = (cuenta[limpia] || 0) + 1;
    const d = new URL(e.name).host;
    porDominio[d] = porDominio[d] || { peticiones: 0, kb: 0 };
    porDominio[d].peticiones++;
    porDominio[d].kb += (e.transferSize || 0) / 1024;
  }
  const repetidas = Object.entries(cuenta).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
  if (repetidas.length) console.table(repetidas.map(([url, n]) => ({ veces: n, url: url.slice(-70) })));
  console.table(Object.entries(porDominio)
    .map(([dominio, v]) => ({ dominio, peticiones: v.peticiones, kb: Math.round(v.kb) }))
    .sort((a, b) => b.kb - a.kb));
})();
