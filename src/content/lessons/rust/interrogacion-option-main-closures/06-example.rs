fn main() -> Result<(), Box<dyn std::error::Error>> {
    let contenido = std::fs::read_to_string("config.toml")?;
    println!("{contenido}");
    Ok(())
}
