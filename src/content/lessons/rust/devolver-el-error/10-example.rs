fn leer_config(puerto: &str, hilos: &str) -> Result<Config, ParseIntError> {
    let puerto = puerto.parse::<u16>()?;
    let hilos = hilos.parse::<u32>()?;
    Ok(Config { puerto, hilos })
}
