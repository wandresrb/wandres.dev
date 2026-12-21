// Restauracion tras un descarte.
if (document.wasDiscarded) {
  restaurarDesdeInstantanea();
}

// Congelacion y reanudacion, donde exista.
document.addEventListener('freeze', () => {
  guardarInstantanea();   // Ultima oportunidad garantizada.
});
document.addEventListener('resume', () => {
  // El proceso sobrevivio: no hace falta restaurar nada.
});

// Universal y el que de verdad importa.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') guardarInstantanea();
});
