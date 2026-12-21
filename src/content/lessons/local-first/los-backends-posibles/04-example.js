// El almacen clave valor de la compilacion oficial, con su clase de comodidad
const db = new sqlite3.oo1.JsStorageDb("local");
db.exec("CREATE TABLE IF NOT EXISTS ajustes(clave TEXT PRIMARY KEY, valor TEXT)");
const bytes = sqlite3.capi.sqlite3_js_kvvfs_size("local"); // estimacion de uso
