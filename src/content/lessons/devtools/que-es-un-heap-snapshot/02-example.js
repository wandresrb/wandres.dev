// Medida agregada de memoria de la pagina, si el contexto lo permite
(async () => {
  if (!crossOriginIsolated) {
    console.warn('Se necesita aislamiento de origen cruzado. Las cabeceras COOP y COEP.');
  }
  if (typeof performance.measureUserAgentSpecificMemory !== 'function') {
    console.warn('API no disponible en este navegador o contexto.');
    // Alternativa aproximada, solo en Chrome y con valores cuantizados:
    if (performance.memory) {
      console.table([{
        usadoMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1),
        totalMB: +(performance.memory.totalJSHeapSize / 1048576).toFixed(1),
        limiteMB: +(performance.memory.jsHeapSizeLimit / 1048576).toFixed(1)
      }]);
    }
    return;
  }
  const r = await performance.measureUserAgentSpecificMemory();
  console.log('Total:', (r.bytes / 1048576).toFixed(1), 'MB');
  console.table(r.breakdown
    .filter(b => b.bytes > 0)
    .map(b => ({
      mb: +(b.bytes / 1048576).toFixed(2),
      tipos: b.types.join(', '),
      contexto: b.attribution.map(a => a.url).join(', ') || '(propio)'
    }))
    .sort((a, b) => b.mb - a.mb));
})();
