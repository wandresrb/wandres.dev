fn cargar(ruta: &str) -> Result<i32, Box<dyn std::error::Error>> {
    let texto = std::fs::read_to_string(ruta)?;   // io::Error -> Box<dyn Error>
    let n: i32 = texto.trim().parse()?;           // ParseIntError -> Box<dyn Error>
    Ok(n)
}
