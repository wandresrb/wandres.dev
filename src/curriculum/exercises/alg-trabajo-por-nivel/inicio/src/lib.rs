//! El árbol de recursión de T(n) = a · T(n / b) + n^c, nivel por nivel.

/// El trabajo de cada nivel, de la raíz hacia abajo; el último valor son las hojas.
pub fn niveles(a: u64, b: u64, c: u32, n: u64) -> Vec<u64> {
    // Lleva cuántas llamadas hay y de qué tamaño; baja hasta el tamaño 1.
    let _ = (a, b, c, n);
    Vec::new()
}

/// 1 si a > b^c, 2 si a = b^c y 3 si a < b^c.
pub fn caso(a: u64, b: u64, c: u32) -> u32 {
    let _ = (a, b, c);
    0
}
