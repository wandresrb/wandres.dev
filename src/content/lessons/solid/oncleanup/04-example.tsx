createEffect(() => {
  const canal = suscripcion();
  const socket = abrir(canal);
  onCleanup(() => socket.cerrar());  // corre antes de cada rerun Y al disponer
});
