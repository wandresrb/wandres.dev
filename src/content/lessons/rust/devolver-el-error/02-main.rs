use std::num::ParseIntError;

struct Config {
    puerto: u16,
    hilos: u32,
}

fn leer_config(puerto: &str, hilos: &str) -> Result<Config, ParseIntError> {
    let puerto = match puerto.parse::<u16>() {
        Ok(n) => n,
        Err(error) => return Err(error),
    };
    let hilos = match hilos.parse::<u32>() {
        Ok(n) => n,
        Err(error) => return Err(error),
    };
    Ok(Config { puerto, hilos })
}

fn main() {
    match leer_config("8080", "cuatro") {
        Ok(config) => println!("escuchando en {} con {} hilos", config.puerto, config.hilos),
        Err(error) => println!("configuración inválida: {error}"),
    }
}
