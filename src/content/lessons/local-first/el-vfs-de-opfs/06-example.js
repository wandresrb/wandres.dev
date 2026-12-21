// Dentro del worker, antes de abrir nada
function vfsDisponible(sqlite3) {
  const disponibles = ["opfs", "opfs-wl", "opfs-sahpool"]
    .filter((n) => !!sqlite3.capi.sqlite3_vfs_find(n));

  if (disponibles.length === 0) {
    throw new Error("SIN_PERSISTENCIA: revisa cabeceras, worker y navegador");
  }
  return disponibles;
}
