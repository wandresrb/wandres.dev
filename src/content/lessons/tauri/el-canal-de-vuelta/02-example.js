// Si ves esto, falta un evento.
setInterval(async () => {
  const estado = await commands.estadoSincronizacion();
  pintar(estado);
}, 1000);
