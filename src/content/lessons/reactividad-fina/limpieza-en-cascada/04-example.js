efecto(() => {
  const socket = new WebSocket(url());
  alLimpiar(() => socket.close());          // limpieza del padre

  efecto(() => {                             // hijo
    const id = setInterval(() => socket.send(ping()), 1000);
    alLimpiar(() => clearInterval(id));      // limpieza del hijo
  });
});
