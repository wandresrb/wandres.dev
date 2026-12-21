// Ninguna de estas tres magnitudes necesita que el otro lado coopere.
const salud = {
  silencio: Date.now() - ultimaConfirmacionRecibida,
  pendientes: colaDeSalida.length,
  antiguedadDeLoAjeno: Date.now() - ultimaIntegracionDeCambiosRemotos,
};
// Y ninguna afirma nada sobre el estado de la red, que es indecidible.
