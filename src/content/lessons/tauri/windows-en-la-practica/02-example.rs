// el nombre es una sola cadena: la estructura la metes tú
fn nombre(cuenta: &str) -> String {
    format!("dev.wandres.miapp:{cuenta}")
}

pub fn leer(cuenta: &str) -> Result<Option<String>, Error> {
    match Entry::new(SERVICIO, cuenta)?.get_password() {
        Ok(s) => Ok(Some(s)),
        Err(keyring::Error::NoEntry) => Ok(None),
        // aquí no hay "denegado" — no hay diálogo — pero sí "no descifra"
        Err(e) if es_de_descifrado(&e) => {
            let _ = borrar(cuenta);          // nivel 36.3: limpiar lo muerto
            Ok(None)
        }
        Err(e) => Err(e.into()),
    }
}
