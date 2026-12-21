fn main() -> Result<(), Box<dyn std::error::Error>> {
    let contenido = std::fs::read_to_string("config.toml")?;
    println!("{contenido}");
    Ok(())   // si algo falla, main devuelve Err y el proceso sale con código ≠ 0
}
