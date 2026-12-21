// En el proceso Core de Tauri (Rust): acceso directo a llamadas al sistema
use std::fs::File;
use std::io::{self, Read};
use std::path::Path;

pub fn leer_config_host(ruta: &Path) -> io::Result<String> {
    // Syscall directa open() + read() bajo los privilegios del proceso
    let mut archivo = File::open(ruta)?;
    let mut contenido = String::new();
    archivo.read_to_string(&mut contenido)?;
    Ok(contenido)
}
