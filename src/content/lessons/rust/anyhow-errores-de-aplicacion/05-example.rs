use anyhow::{Context, Result};

fn arrancar() -> Result<()> {
    let umbral = leer_umbral("umbral.txt")
        .context("configurando el limitador de peticiones")?;
    println!("umbral: {umbral}");
    Ok(())
}
