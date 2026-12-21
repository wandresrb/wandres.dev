// Diagnostico rapido: cuantas instancias vivas hay ahora mismo
console.table(
  ScrollTrigger.getAll().map((t) => ({
    id: t.vars.id,
    start: Math.round(t.start),
    end: Math.round(t.end),
    activa: t.isActive,
  }))
);
