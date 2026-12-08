//! Cuántas búsquedas justifican ordenar.

/// Máximo de comparaciones de merge sort: n · c − 2^c + 1, con c = ⌈log₂ n⌉.
pub fn costo_ordenar(n: u64) -> u64 {
    let _ = n;
    0
}

/// Máximo de comparaciones de una búsqueda binaria: ⌊log₂ n⌋ + 1.
pub fn costo_binaria(n: u64) -> u64 {
    let _ = n;
    0
}

/// El menor q ≥ 1 con costo_ordenar(n) + q · costo_binaria(n) < q · n, si existe.
pub fn equilibrio(n: u64) -> Option<u64> {
    let _ = n;
    None
}
