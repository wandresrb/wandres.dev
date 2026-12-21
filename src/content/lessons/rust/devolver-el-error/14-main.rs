use std::num::ParseIntError;

struct Config {
    puerto: u16,
    hilos: u32,
}

fn leer_config(puerto: &str, hilos: &str) -> Result<Config, ParseIntError> {
    let puerto = puerto.parse::<u16>()?;
    let hilos = hilos.parse::<u32>()?;
    Ok(Config { puerto, hilos })
}

fn arrancar(puerto: &str, hilos: &str) -> Result<String, ParseIntError> {
    let config = leer_config(puerto, hilos)?;
    Ok(format!("escuchando en {} con {} hilos", config.puerto, config.hilos))
}

fn main() {
    match arrancar("8080", "cuatro") {
        Ok(mensaje) => println!("{mensaje}"),
        Err(error) => println!("no arrancó: {error}"),
    }
}
