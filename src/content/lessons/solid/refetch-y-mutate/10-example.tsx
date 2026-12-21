async function alternarFavorito(articulo: Articulo) {
  const previo = articulo.favorito;
  // 1. optimismo: actualiza la UI ya, sin esperar al servidor
  mutate((lista) => marcar(lista!, articulo.id, !previo));
  try {
    // 2. confirma contra el servidor
    await fetch(`/api/favorito/${articulo.id}`, { method: "POST" });
  } catch {
    // 3. reversion: deshaz el cambio local si fallo
    mutate((lista) => marcar(lista!, articulo.id, previo));
  }
}
