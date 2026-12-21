// La convergencia fuerte es una propiedad comprobable, no una esperanza.
function convergenciaFuerte(operaciones) {
  const a = replica();
  const b = replica();
  for (const op of operaciones) a.entregar(op);
  for (const op of barajar(operaciones)) b.entregar(op); // mismo conjunto, otro orden
  // Sin ninguna comunicacion entre a y b, sin deshacer nada, sin arbitro:
  return equivalentes(a.estado, b.estado);
}
