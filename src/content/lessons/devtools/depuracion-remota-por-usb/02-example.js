// Panel de estado del dispositivo real, para ejecutar por depuracion remota
(() => {
  const informe = {
    agente: navigator.userAgent.slice(0, 100),
    nucleos: navigator.hardwareConcurrency ?? 'no expuesto',
    memoriaGB: navigator.deviceMemory ?? 'no expuesta',
    areaVisible: innerWidth + 'x' + innerHeight,
    relacionPixeles: devicePixelRatio,
    pixelesFisicos: Math.round(innerWidth * devicePixelRatio) + 'x' + Math.round(innerHeight * devicePixelRatio),
    conexion: navigator.connection?.effectiveType ?? 'no expuesta',
    rttMs: navigator.connection?.rtt ?? null,
    bajadaMbps: navigator.connection?.downlink ?? null,
    ahorroDatos: navigator.connection?.saveData ?? null,
    memoriaJS: performance.memory
      ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB'
      : 'no expuesta'
  };
  console.table([informe]);

  // Bateria, si el navegador la expone: la reduccion termica y el ahorro
  // de energia cambian el rendimiento de forma medible
  navigator.getBattery?.().then(b => {
    console.log('Bateria:', Math.round(b.level * 100) + '%', b.charging ? '(cargando)' : '(descargando)');
    console.log('Con la bateria baja y sin cargar, el rendimiento sera peor.');
  }).catch(() => {});

  // Cuota de almacenamiento real de este dispositivo
  navigator.storage?.estimate?.().then(e => {
    console.log('Cuota:', Math.round(e.quota / 1048576), 'MB | usado:', Math.round(e.usage / 1048576), 'MB');
  });
})();
