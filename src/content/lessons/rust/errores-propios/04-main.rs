use std::num::ParseIntError;

enum ErrorConfig {
    SinIgual,
    NoEsNumero(ParseIntError),
    PuertoCero,
}

impl ErrorConfig {
    fn mensaje(&self) -> String {
        match self {
            ErrorConfig::SinIgual => String::from("le falta el ="),
            ErrorConfig::NoEsNumero(error) => format!("el puerto no es un número ({error})"),
            ErrorConfig::PuertoCero => String::from("el puerto no puede ser 0"),
        }
    }
}

fn leer_puerto(linea: &str) -> Result<u16, ErrorConfig> {
    let (_, valor) = linea.split_once('=').ok_or(ErrorConfig::SinIgual)?;
    let puerto = valor.trim().parse::<u16>().map_err(ErrorConfig::NoEsNumero)?;
    if puerto == 0 {
        return Err(ErrorConfig::PuertoCero);
    }
    Ok(puerto)
}

fn main() {
    for linea in ["puerto = 8080", "puerto 8080", "puerto = 80a", "puerto = 0"] {
        match leer_puerto(linea) {
            Ok(puerto) => println!("«{linea}»: puerto {puerto}"),
            Err(error) => println!("«{linea}»: {}", error.mensaje()),
        }
    }
}
