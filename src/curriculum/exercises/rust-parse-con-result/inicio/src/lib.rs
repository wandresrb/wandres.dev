use std::num::ParseIntError;

pub fn meses(edad: &str) -> Result<u32, ParseIntError> {
    let años: u32 = edad.parse().unwrap();
    Ok(años * 12)
}
