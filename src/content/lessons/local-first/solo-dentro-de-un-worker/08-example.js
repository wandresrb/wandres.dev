// sql.js: sin worker, sin OPFS, sin restriccion
const SQL = await initSqlJs();
const bytes = await (await fetch('/base.sqlite')).arrayBuffer();
const db = new SQL.Database(new Uint8Array(bytes));

const filas = db.exec('SELECT id, titulo FROM notas'); // sincrono de verdad
// Para persistir: volcar la base ENTERA y guardarla
await guardarEnIndexedDB(db.export());
