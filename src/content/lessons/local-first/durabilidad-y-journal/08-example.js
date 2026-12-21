// El orden importa: exclusivo primero, modo despues
const db = new sqlite3.oo1.OpfsDb("/app.db", "c");
db.exec("PRAGMA locking_mode=exclusive");
db.exec("PRAGMA journal_mode=WAL");
