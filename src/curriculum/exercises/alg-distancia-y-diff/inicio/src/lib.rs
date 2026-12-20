//! La distancia de edición con una tabla de prefijos, y el diff.

#[derive(Clone, Copy)]
pub enum Op {
    Copiar(u8),
    Sustituir(u8, u8),
    Borrar(u8),
    Insertar(u8),
}

pub fn distancia(a: &[u8], b: &[u8]) -> usize {
    // Escribe aquí la tabla de prefijos.
    let _ = (a, b);
    0
}

pub fn diff(a: &[u8], b: &[u8]) -> Vec<Op> {
    // Sube por la tabla con la preferencia del enunciado e invierte.
    let _ = (a, b);
    Vec::new()
}
