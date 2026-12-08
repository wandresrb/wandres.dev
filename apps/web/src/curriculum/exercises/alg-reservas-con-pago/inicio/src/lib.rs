//! Tres problemas parecidos. Decide la estrategia de cada uno.

/// El mayor número de pedidos `(inicio, fin, pago)` sin solapes.
pub fn mas_reservas(pedidos: &[(i32, i32, i32)]) -> usize {
    pedidos.len().min(1)
}

/// El mayor pago total sin solapes.
pub fn mas_pago(pedidos: &[(i32, i32, i32)]) -> i64 {
    pedidos.iter().map(|p| p.2 as i64).max().unwrap_or(0)
}

/// La menor suma de un camino desde la cima.
pub fn triangulo(filas: &[Vec<i32>]) -> i64 {
    filas.iter().map(|f| f[0] as i64).sum()
}
