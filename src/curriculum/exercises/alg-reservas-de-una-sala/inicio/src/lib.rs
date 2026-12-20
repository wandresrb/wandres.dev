//! La sala: aceptar el mayor número de pedidos sin solapes.

/// Cuántos pedidos `(inicio, fin)` se pueden aceptar como máximo.
pub fn max_reservas(pedidos: &[(i32, i32)]) -> usize {
    // Escribe aquí la regla que demostró el tema.
    pedidos.len().min(1)
}
