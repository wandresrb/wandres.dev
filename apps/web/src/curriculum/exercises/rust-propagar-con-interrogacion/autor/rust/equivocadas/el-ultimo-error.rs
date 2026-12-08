// concepto: rust-operador-interrogacion
use std::num::ParseIntError;

pub fn sumar(linea: &str) -> Result<u32, ParseIntError> {
    let mut total = 0;
    for parte in linea.split(',') {
        total += parte.trim().parse::<u32>()?;
    }
    Ok(total)
}

pub fn sumar_lineas(texto: &str) -> Result<u32, ParseIntError> {
    let mut total = 0;
    let mut fallo = None;
    for linea in texto.lines() {
        match sumar(linea) {
            Ok(n) => total += n,
            Err(error) => fallo = Some(error),
        }
    }
    match fallo {
        Some(error) => Err(error),
        None => Ok(total),
    }
}
