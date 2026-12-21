// Reparto del peso por tipo, con aviso de lo que no viene comprimido
(() => {
  const r = performance.getEntriesByType('resource');
  const porTipo = {};
  const sinComprimir = [];
  for (const e of r) {
    const t = e.initiatorType || 'otro';
    porTipo[t] = porTipo[t] || { peticiones: 0, kbRed: 0, kbReal: 0 };
    porTipo[t].peticiones++;
    porTipo[t].kbRed += (e.transferSize || 0) / 1024;
    porTipo[t].kbReal += (e.decodedBodySize || 0) / 1024;
    if (e.decodedBodySize > 4096 && e.encodedBodySize >= e.decodedBodySize &&
        /\.(js|css|html|json|svg|txt|xml)(\?|$)/.test(e.name)) sinComprimir.push(e.name);
  }
  console.table(Object.entries(porTipo).map(([tipo, v]) => ({
    tipo, peticiones: v.peticiones, kbRed: Math.round(v.kbRed), kbReal: Math.round(v.kbReal),
    ratio: v.kbRed ? (v.kbReal / v.kbRed).toFixed(1) + 'x' : ''
  })).sort((a, b) => b.kbRed - a.kbRed));
  if (sinComprimir.length) console.warn('recursos de texto sin comprimir:', sinComprimir);
})();
