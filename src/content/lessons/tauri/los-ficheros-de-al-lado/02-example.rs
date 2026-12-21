// devuelve "ok" si todo está bien; si no, la lista de problemas
let resultado: String = conn.query_row("PRAGMA integrity_check", [], |f| f.get(0))?;
if resultado != "ok" {
    // la base está dañada: ver abajo
}
