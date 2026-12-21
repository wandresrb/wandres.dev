// Copia como TSV, listo para pegar en cualquier hoja de calculo
function copiarTabla(filas) {
  const cols = Object.keys(filas[0]);
  copy([cols.join('\t'), ...filas.map(f => cols.map(c => f[c]).join('\t'))].join('\n'));
}
copiarTabla(
  performance.getEntriesByType('resource')
    .map(r => ({ url: r.name, tipo: r.initiatorType, ms: Math.round(r.duration), bytes: r.transferSize || 0 }))
);
