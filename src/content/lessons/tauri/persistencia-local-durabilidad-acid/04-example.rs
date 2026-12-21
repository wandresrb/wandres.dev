use std::fs::File;
use std::io::{self, Write};
use std::path::Path;

pub fn guardar_con_durabilidad(ruta: &Path, payload: &[u8]) -> io::Result<()> {
    let mut archivo = File::create(ruta)?;
    archivo.write_all(payload)?;

    // La escritura anterior solo modificó la caché de páginas (Page Cache) en RAM del kernel.
    // sync_all emite la syscall fsync() que fuerza al controlador del disco a vaciar
    // sus buffers físicos antes de retornar éxito.
    archivo.sync_all()?;
    Ok(())
}
