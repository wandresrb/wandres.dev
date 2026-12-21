fn leer_config() -> Result<String, std::io::Error> {
    let contenido = match std::fs::read_to_string("config.toml") {
        Ok(c) => c,
        Err(e) => return Err(e),   // propagamos el error tal cual
    };
    Ok(contenido.trim().to_string())
}
