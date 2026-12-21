//! Un programa lineal de dos variables, resuelto probando las esquinas.

/// El máximo de c.0 · x + c.1 · y, con x, y ≥ 0 y a · x + b · y ≤ e para cada (a, b, e).
/// Devuelve la fracción reducida (p, q), con q > 0.
pub fn maximo(c: (i64, i64), restricciones: &[(i64, i64, i64)]) -> (i64, i64) {
    // Escribe aquí: cruza cada par de rectas, descarta los puntos fuera y guarda el mejor.
    let _ = (c, restricciones);
    (0, 1)
}
