use std::num::ParseIntError;

fn suma_de(textos: &[&str]) -> Result<i32, ParseIntError> {
    let numeros: Vec<i32> = textos.iter().map(|s| s.parse()).collect::<Result<_, _>>()?;
    Ok(numeros.iter().sum())
}

assert_eq!(suma_de(&["10", "20", "12"]).unwrap(), 42);
assert!(suma_de(&["10", "?", "12"]).is_err()); // el "?" no parsea, corta y propaga
