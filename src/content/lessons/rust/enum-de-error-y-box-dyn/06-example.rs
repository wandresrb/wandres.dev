use std::error::Error;

fn cargar_puerto(ruta: &str) -> Result<u16, Box<dyn Error>> {
    let texto = std::fs::read_to_string(ruta)?; // io::Error   -> Box<dyn Error>
    let puerto: u16 = texto.trim().parse()?;     // ParseIntError -> Box<dyn Error>
    Ok(puerto)
}
