fn suma_fichero(ruta: &str) -> Result<i32, MiError> {
    let texto = std::fs::read_to_string(ruta)?;   // io::Error propagado y convertido
    let mut total = 0;
    for linea in texto.lines() {
        total += linea.trim().parse::<i32>()?;     // ParseIntError propagado y convertido
    }
    Ok(total)
}
