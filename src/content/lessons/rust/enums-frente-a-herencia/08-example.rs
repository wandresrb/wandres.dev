fn primer_par(v: &[i32]) -> Option<i32> {
    v.iter().copied().find(|n| n % 2 == 0)   // Option: hay par o no lo hay
}

fn doblar_primer_par(v: &[i32]) -> Option<i32> {
    primer_par(v).map(|n| n * 2)             // map: transforma el Some, respeta el None
}

fn leer_puerto(texto: &str) -> Result<u16, std::num::ParseIntError> {
    let port: u16 = texto.parse()?;          // ?: propaga el Err, extrae el Ok
    Ok(port)
}
