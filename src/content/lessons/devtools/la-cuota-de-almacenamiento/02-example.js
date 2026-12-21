// Cuota, uso y desglose por mecanismo
(async () => {
  if (!navigator.storage?.estimate) return console.warn('API de estimacion no disponible.');

  const e = await navigator.storage.estimate();
  const mb = b => +(b / 1048576).toFixed(2);

  console.table([{
    usadoMB: mb(e.usage),
    cuotaMB: mb(e.quota),
    porcentaje: +(100 * e.usage / e.quota).toFixed(2) + '%',
    libreMB: mb(e.quota - e.usage)
  }]);

  // El desglose por mecanismo no es estandar pero Chrome lo expone
  if (e.usageDetails) {
    console.table(Object.entries(e.usageDetails)
      .map(([mecanismo, bytes]) => ({ mecanismo, mb: mb(bytes) }))
      .sort((a, b) => b.mb - a.mb));
  } else {
    console.log('Este navegador no desglosa el uso por mecanismo.');
  }

  const persistente = await navigator.storage.persisted?.();
  console.log('Almacenamiento persistente concedido:', persistente);
})();
