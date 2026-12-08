//! Dos maneras de quitar un valor y lo que cuesta cada una.

/// El array sin ninguna aparición de `x`, en orden.
pub fn quitar(a: &[i64], x: i64) -> Vec<i64> {
    let _ = x;
    a.to_vec()
}

/// Valores movidos al borrar de uno en uno, con la longitud y la posición de cada momento.
pub fn movimientos_uno_a_uno(a: &[i64], x: i64) -> u64 {
    let _ = (a, x);
    0
}

/// Escrituras de la compactación en una pasada.
pub fn escrituras_compactando(a: &[i64], x: i64) -> u64 {
    let _ = (a, x);
    0
}
