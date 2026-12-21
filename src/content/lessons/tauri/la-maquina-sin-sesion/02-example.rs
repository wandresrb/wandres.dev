pub enum Fuente { Almacen, Entorno, Fichero, Ninguna }

pub fn obtener(cuenta: &str) -> (Option<String>, Fuente) {
    // 1 · el almacén del sistema, si hay
    if let Ok(Some(s)) = almacen::leer(cuenta) {
        return (Some(s), Fuente::Almacen);
    }
    // 2 · el entorno, para ejecuciones desatendidas
    if let Ok(s) = std::env::var("MIAPP_TOKEN") {
        return (Some(s), Fuente::Entorno);
    }
    // 3 · un fichero, si quien orquesta lo puso
    if let Some(s) = fichero_de_secreto() {
        return (Some(s), Fuente::Fichero);
    }
    (None, Fuente::Ninguna)
}
