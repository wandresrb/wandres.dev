// src/lib.rs  (toda la logica, publica y comprobable)
pub fn ejecutar(args: &[String]) -> Result<String, String> {
    // ...
    Ok(format!("procesados {} argumentos", args.len()))
}
