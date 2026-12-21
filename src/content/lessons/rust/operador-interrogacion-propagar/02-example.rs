fn suma_fichero(ruta: &str) -> Result<i32, MiError> {
    let texto = match std::fs::read_to_string(ruta) {
        Ok(t) => t,
        Err(e) => return Err(MiError::from(e)),   // propaga convirtiendo
    };
    let mut total = 0;
    for linea in texto.lines() {
        total += match linea.trim().parse::<i32>() {
            Ok(n) => n,
            Err(e) => return Err(MiError::from(e)),
        };
    }
    Ok(total)
}
