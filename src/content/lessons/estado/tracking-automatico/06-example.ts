// version con enlace bidireccional y limpieza
function efecto(fn: () => void): void {
  const fuentes = new Set<Set<Efecto>>();     // conjuntos donde estoy suscrito

  const correr: Efecto = () => {
    for (const s of fuentes) s.delete(correr); // baja de las fuentes viejas
    fuentes.clear();
    const previo = activo;
    activo = correr;
    try { fn(); } finally { activo = previo; }
  };
  correr();
}
