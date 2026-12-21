// guardar — actualiza si ya existe con el mismo servicio y cuenta
pub fn guardar(cuenta: &str, secreto: &str) -> Result<(), Error> {
    Entry::new(SERVICIO, cuenta)?.set_password(secreto)?;
    Ok(())
}

// leer — tres resultados, no dos
pub fn leer(cuenta: &str) -> Result<Option<String>, Error> {
    match Entry::new(SERVICIO, cuenta)?.get_password() {
        Ok(s) => Ok(Some(s)),
        Err(keyring::Error::NoEntry) => Ok(None),        // normal: primera vez, o borrado
        Err(e) if es_denegado(&e) => Ok(None),           // el usuario dijo que no: igual que ausente
        Err(e) => Err(e.into()),                          // esto sí es un fallo
    }
}

// borrar — al cerrar sesión, y tolerando que no esté
pub fn borrar(cuenta: &str) -> Result<(), Error> {
    match Entry::new(SERVICIO, cuenta)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(e.into()),
    }
}
