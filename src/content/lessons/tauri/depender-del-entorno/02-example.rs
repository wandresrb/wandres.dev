fn localizar(nombre: &str) -> Option<PathBuf> {
    // 1 · lo que el usuario haya configurado explícitamente, si lo ofreces
    if let Some(p) = prefs::ruta_de_herramienta(nombre) { if p.exists() { return Some(p); } }

    // 2 · las rutas habituales de cada sistema, no solo el entorno heredado
    for base in RUTAS_HABITUALES {
        let p = Path::new(base).join(nombre);
        if p.exists() { return Some(p); }
    }

    // 3 · y el entorno, por si acaso
    which(nombre).ok()
}
