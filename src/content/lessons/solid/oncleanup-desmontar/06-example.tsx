function Sesion() {
  onMount(() => {
    const conexion = abrirConexion();
    onCleanup(() => conexion.cerrar());        // se registra primero -> se limpia despues

    const canal = conexion.abrirCanal();       // depende de la conexion
    onCleanup(() => canal.desuscribir());      // se registra despues -> se limpia primero
  });
  return <div>...</div>;
}
