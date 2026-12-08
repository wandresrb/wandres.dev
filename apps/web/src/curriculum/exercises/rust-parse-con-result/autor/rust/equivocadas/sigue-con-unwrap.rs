// concepto: rust-result-y-panic
use std::num::ParseIntError;

pub fn meses(edad: &str) -> Result<u32, ParseIntError> {
    let años: u32 = edad.parse().expect("la edad tiene que ser un número");
    Ok(años * 12)
}
