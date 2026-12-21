// vanilla, con una función de limpieza explícita
async function montar() {
  const unlisten = await listen('catalogo-actualizado', (e) => refrescar(e.payload));
  return () => unlisten();          // quien montó, desmonta
}
