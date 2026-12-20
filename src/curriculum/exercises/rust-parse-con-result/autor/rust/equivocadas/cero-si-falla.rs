// concepto: rust-result-y-panic
use std::num::ParseIntError;

pub fn meses(edad: &str) -> Result<u32, ParseIntError> {
    match edad.parse::<u32>() {
        Ok(años) => Ok(años * 12),
        Err(_) => Ok(0),
    }
}
