// Congela toda la actividad periodica para que la grabacion quede limpia
(() => {
  const intervalosOriginales = [];
  // Barrido de identificadores: cancela intervalos activos
  const maximo = setInterval(() => {}, 100000);
  for (let i = 1; i <= maximo; i++) clearInterval(i);
  clearInterval(maximo);
  console.log('Intervalos cancelados hasta el identificador', maximo);

  // Bloquea la creacion de nuevos intervalos durante la sesion
  const originalSetInterval = window.setInterval;
  window.setInterval = function (fn, ms, ...resto) {
    console.warn('Intervalo bloqueado durante la sesion de memoria:', ms, 'ms');
    return 0;
  };

  // Pausa las animaciones en curso
  document.getAnimations().forEach(a => a.pause());

  window.restaurarActividad = () => {
    window.setInterval = originalSetInterval;
    document.getAnimations().forEach(a => a.play());
    console.log('Actividad restaurada. Recarga si algo se comporta raro.');
  };
  console.log('Actividad periodica congelada. Ejecuta restaurarActividad() al terminar.');
})();
