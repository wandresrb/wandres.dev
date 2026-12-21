use anyhow::{anyhow, bail, ensure, Result};
use std::collections::HashMap;

fn validar(edad: i32) -> Result<()> {
    if edad < 0 {
        bail!("la edad no puede ser negativa: {edad}"); // return Err(anyhow!(...))
    }
    ensure!(edad <= 150, "edad implausible: {edad}");   // if !cond { bail!(...) }
    Ok(())
}

fn buscar(tabla: &HashMap<u32, String>, id: u32) -> Result<String> {
    tabla.get(&id)
        .cloned()
        .ok_or_else(|| anyhow!("no existe el usuario {id}")) // Option -> Result
}
