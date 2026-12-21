// Chromium expone si esta carga viene de una pestana descartada.
if (document.wasDiscarded) {
  // El usuario perdio el estado. Restáuralo desde sessionStorage
  // y, sobre todo, cuéntalo como metrica: es una senal de presion
  // de memoria que ninguna otra te va a dar.
  restaurarBorrador();
  enviarMetrica({ tipo: 'pestana-descartada' });
}
