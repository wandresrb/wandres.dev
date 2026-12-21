// Al abrir, siempre, y en este orden
db.exec("PRAGMA foreign_keys = ON");
const version = db.selectValue("PRAGMA user_version");
for (const migracion of migraciones.slice(version)) {
  db.transaction(() => { migracion(db); });
}
db.exec(`PRAGMA user_version = ${migraciones.length}`);
