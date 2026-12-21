use anyhow::{Context, Result};

fn leer_umbral(ruta: &str) -> Result<u32> {
    let texto = std::fs::read_to_string(ruta)
        .with_context(|| format!("no se pudo leer '{ruta}'"))?;
    let umbral: u32 = texto.trim().parse()
        .with_context(|| format!("'{}' no es un numero valido", texto.trim()))?;
    Ok(umbral)
}
