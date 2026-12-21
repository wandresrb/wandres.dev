// el core traduce el enlace a una acción, y el frontend recibe la acción — no la ruta
fn accion_de(enlace: &Url) -> Option<Accion> {
    match (enlace.host_str(), enlace.path()) {
        (Some("proyecto"), p) => p.trim_start_matches('/').parse().ok().map(Accion::AbrirProyecto),
        (Some("ajustes"), _) => Some(Accion::AbrirAjustes),
        _ => None,
    }
}
