// concepto: rust-operador-interrogacion
use std::num::ParseIntError;

pub fn sumar(linea: &str) -> Result<u32, ParseIntError> {
    let mut total = 0;
    for parte in linea.split(',') {
        if let Ok(n) = parte.trim().parse::<u32>() {
            total += n;
        }
    }
    Ok(total)
}

pub fn sumar_lineas(texto: &str) -> Result<u32, ParseIntError> {
    let mut total = 0;
    for linea in texto.lines() {
        total += sumar(linea)?;
    }
    Ok(total)
}
