// 1 · "no está" y "denegado" son caminos, no errores inesperados
match secretos::leer(&app) {
    Ok(Some(t)) => sesion::restaurar(t),
    Ok(None) => sesion::pedir_credenciales(),      // primera vez, o el usuario lo borró
    Err(e) if e.es_denegado() => sesion::pedir_credenciales(),  // denegó: no insistir
    Err(e) => return Err(e),                        // esto sí es un fallo
}
