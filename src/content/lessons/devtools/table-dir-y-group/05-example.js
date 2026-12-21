// Todas las peticiones de recursos de la pagina, ordenadas por duracion
console.table(
  performance.getEntriesByType('resource')
    .map(r => ({
      recurso: r.name.split('/').pop().slice(0, 40),
      tipo: r.initiatorType,
      ms: Math.round(r.duration),
      kb: Math.round((r.transferSize || 0) / 1024)
    }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 20)
);
