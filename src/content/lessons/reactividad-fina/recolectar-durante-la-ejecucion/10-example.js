// Deduplicacion barata para la representacion de arrays
function seguir(fuente) {
  if (!Observador) return;
  const f = Observador.fuentes;
  if (f && f[f.length - 1] === fuente) return;   // atrapa el caso comun
  // ... tejer la arista completa
}
