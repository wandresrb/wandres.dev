//! La familia ((ax + b) mod p) mod m.

pub fn hash(p: u64, m: u64, a: u64, b: u64, x: u64) -> u64 {
    // Escribe aquí.
    let _ = (p, a, b);
    x % m
}

/// En cuántas funciones de la familia chocan x e y.
pub fn colisiones(p: u64, m: u64, x: u64, y: u64) -> u64 {
    // Escribe aquí.
    let _ = (p, m, x, y);
    0
}

pub fn cota(p: u64, m: u64) -> u64 {
    // Escribe aquí.
    let _ = (p, m);
    0
}
