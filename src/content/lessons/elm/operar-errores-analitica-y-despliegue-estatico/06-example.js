app.ports.telemetria.subscribe((carga) => {
  if (Math.random() > MUESTREO) return;
  navigator.sendBeacon("/telemetria", JSON.stringify({
    ...carga,
    version: window.VERSION_ARTEFACTO,
    sesion: window.SESION_ANONIMA,
  }));
});
