enum MiError {
    Io(std::io::Error),
    Parse(std::num::ParseIntError),
}

impl From<std::io::Error> for MiError {
    fn from(e: std::io::Error) -> Self { MiError::Io(e) }
}
impl From<std::num::ParseIntError> for MiError {
    fn from(e: std::num::ParseIntError) -> Self { MiError::Parse(e) }
}

fn cargar(ruta: &str) -> Result<i32, MiError> {
    let texto = std::fs::read_to_string(ruta)?;   // io::Error → MiError vía From
    let n: i32 = texto.trim().parse()?;           // ParseIntError → MiError vía From
    Ok(n)
}
