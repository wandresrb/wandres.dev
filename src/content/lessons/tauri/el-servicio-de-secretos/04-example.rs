// en Linux, "no hay servicio" es un resultado posible de cualquier operación,
// incluida guardar — no solo de leer
pub fn guardar(cuenta: &str, secreto: &str) -> Result<(), Error> {
    match Entry::new(SERVICIO, cuenta)?.set_password(secreto) {
        Ok(()) => Ok(()),
        Err(e) if sin_servicio(&e) => Err(Error::SinAlmacen),   // nivel 37.4
        Err(e) => Err(e.into()),
    }
}
