// El patron crudo, tal y como lo automatiza la capa de comodidad
const ptr = sqlite3.wasm.allocCString("SELECT count(*) FROM notas");
try {
  const rc = sqlite3.capi.sqlite3_exec(dbPtr, ptr, 0, 0, 0);
  if (rc) throw new Error(sqlite3.capi.sqlite3_errmsg(dbPtr));
} finally {
  sqlite3.wasm.dealloc(ptr); // sin recolector de basura al otro lado
}
