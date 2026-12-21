#![no_std]

/// Media entera de un slice, sin asignar nada: puro core.
fn media(datos: &[i32]) -> Option<i32> {
    if datos.is_empty() {
        return None;                       // Option: vive en core
    }
    let suma: i32 = datos.iter().sum();    // el iterador no asigna
    Some(suma / datos.len() as i32)
}
