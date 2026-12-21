// La pestana puede quedar congelada entre estas dos lineas.
document.addEventListener("freeze", () => {
  // Ultimo instante util: deja constancia de hasta donde llegamos.
  marcarComoPosiblementeParticionado(Date.now());
});

document.addEventListener("resume", () => {
  // No sabemos cuanto tiempo paso ni que ocurrio fuera. Lo unico honesto
  // es no confiar en nada que tuvieramos en vuelo y volver a preguntar.
  descartarOperacionesEnVuelo();
  reanudarSincronizacion();
});
