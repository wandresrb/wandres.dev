// === CAPA BINARIO: error opaco con anyhow ===
use anyhow::{Context, Result};

fn main() -> Result<()> {
    let reg = leer_registro(42)
        .context("cargando el registro del usuario activo")?; // ErrorRepo -> anyhow::Error
    println!("registro: {reg}");
    Ok(())
}
