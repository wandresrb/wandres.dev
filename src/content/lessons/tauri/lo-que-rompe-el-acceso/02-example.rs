match secretos::leer(&cuenta) {
    Ok(Some(t)) => sesion::restaurar(t),
    // no está, no descifra, o el material cambió: todos aquí
    Ok(None) => sesion::pedir_credenciales(),
    Err(e) if e.es_de_descifrado() => {
        secretos::borrar(&cuenta).ok();   // limpiar lo que ya no sirve
        sesion::pedir_credenciales()
    }
    Err(e) => Err(e),
}
