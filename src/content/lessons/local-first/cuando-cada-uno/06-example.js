// Instrumentacion que convierte el criterio en un dato en vez de una opinion
function medirRiesgo(traza) {
  const porCampo = new Map();
  for (const ev of traza) {
    const c = porCampo.get(ev.campo) ?? { escrituras: 0, concurrentes: 0 };
    c.escrituras += 1;
    if (ev.concurrente) c.concurrentes += 1;
    porCampo.set(ev.campo, c);
  }
  return [...porCampo].map(([campo, c]) => ({
    campo,
    tasa: c.concurrentes / c.escrituras,
    politica: ESQUEMA[campo]?.politica ?? POR_DEFECTO,
  }));
}
