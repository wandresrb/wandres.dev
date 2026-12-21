// Solicitar almacenamiento persistente y comprobar el resultado
(async () => {
  if (!navigator.storage?.persist) return console.warn('No disponible.');

  const yaEra = await navigator.storage.persisted();
  if (yaEra) return console.log('Ya era persistente.');

  const concedido = await navigator.storage.persist();
  console.log(concedido
    ? 'Concedido: este origen queda exento del desalojo automatico.'
    : 'Denegado: el navegador no considera que este sitio lo merezca todavia.');

  // La decision depende de heuristicas del navegador. Las habituales:
  console.log('Los criterios tipicos que suben las probabilidades son:');
  console.log('  - que el sitio este instalado como aplicacion');
  console.log('  - que el usuario lo visite con frecuencia');
  console.log('  - que le haya concedido permisos como notificaciones');
  console.log('  - que lo haya marcado como favorito');
})();
