// La misma cantidad de datos, dos ordenes de magnitud de diferencia
const stmt = db.prepare("insert into eventos (dia, tipo, carga) values (?,?,?)");
db.exec("BEGIN");
try {
  for (const e of lote) stmt.bind([e.dia, e.tipo, e.carga]).stepReset();
  db.exec("COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
} finally {
  stmt.finalize();
}
