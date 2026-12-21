// El patron clasico: la base vive en memoria y tu decides cuando y donde guardarla
const bytes = db.export();                 // la base entera como vector de bytes
await guardarEnOpfs("respaldo.sqlite3", bytes);
// y al arrancar, el camino inverso
const db2 = new SQL.Database(await leerDeOpfs("respaldo.sqlite3"));
