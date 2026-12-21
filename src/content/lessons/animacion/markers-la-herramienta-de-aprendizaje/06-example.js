// Auditoria completa de la pagina en una sola linea de consola
console.table(
  ScrollTrigger.getAll().map((t) => ({
    id: t.vars.id ?? "sin-id",
    start: Math.round(t.start),
    end: Math.round(t.end),
    longitud: Math.round(t.end - t.start),
    trigger: t.trigger?.className ?? "ninguno",
  }))
);
