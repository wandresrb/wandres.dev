// Comprobar disponibilidad antes de asumir nada
if (sqlite3.capi.sqlite3_vfs_find("opfs")) {
  const db = new sqlite3.oo1.DB("file:cuaderno.sqlite3?vfs=opfs", "c");
  // Distintas conexiones del mismo proceso pueden usar implementaciones distintas
}
