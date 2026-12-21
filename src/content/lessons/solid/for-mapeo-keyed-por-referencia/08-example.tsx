<For each={conexiones()}>
  {(con) => {
    const socket = abrir(con.url);      // se abre UNA vez, al crear la fila
    onCleanup(() => socket.cerrar());   // se cierra al salir del array
    return <li>{con.nombre}</li>;
  }}
</For>
