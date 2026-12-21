fn leer_config() -> Result<String, std::io::Error> {
    let contenido = std::fs::read_to_string("config.toml")?;   // desenvuelve o propaga
    Ok(contenido.trim().to_string())
}
