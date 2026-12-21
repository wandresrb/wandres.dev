// Solid
onMount(async () => {
  const unlisten = await listen('catalogo-actualizado', (e) => refrescar(e.payload));
  onCleanup(unlisten);
});
