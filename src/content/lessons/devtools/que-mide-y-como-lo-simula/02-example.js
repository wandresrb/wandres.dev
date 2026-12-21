// Registra las condiciones de la maquina junto a la auditoria
(() => {
  const condiciones = {
    fecha: new Date().toISOString(),
    url: location.href,
    nucleos: navigator.hardwareConcurrency,
    memoriaGB: navigator.deviceMemory ?? 'no expuesta',
    conexion: navigator.connection
      ? {
          tipo: navigator.connection.effectiveType,
          bajadaMbps: navigator.connection.downlink,
          rttMs: navigator.connection.rtt,
          ahorroDatos: navigator.connection.saveData
        }
      : 'no expuesta',
    ventana: innerWidth + 'x' + innerHeight,
    dpr: devicePixelRatio,
    agente: navigator.userAgent.slice(0, 90)
  };
  console.table([condiciones]);
  console.log('Copia esto junto a la puntuacion. Sin estas condiciones, dos puntuaciones no se comparan.');

  // Calibracion rapida de la CPU de esta maquina, para saber cuanto vale su factor
  const t0 = performance.now();
  let x = 0;
  for (let i = 0; i < 5e6; i++) x += Math.sqrt(i) % 7;
  const msCalibracion = performance.now() - t0;
  console.log('Referencia de CPU de esta maquina:', Math.round(msCalibracion), 'ms');
  console.log('Compara este numero entre maquinas antes de comparar puntuaciones.');
})();
