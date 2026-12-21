fn main() -> anyhow::Result<()> {
    let umbral = leer_umbral("umbral.txt")?;
    println!("umbral cargado: {umbral}");
    Ok(())
}
