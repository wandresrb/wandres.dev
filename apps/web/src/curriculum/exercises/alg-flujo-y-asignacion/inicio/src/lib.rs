//! Flujo máximo con red residual, corte mínimo y asignación.

/// El valor del flujo máximo de `s` a `t`.
pub fn flujo_maximo(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> i64 {
    // Escribe aquí: busca caminos en la red residual y actualiza los dos sentidos.
    let _ = (n, s, t, aristas);
    0
}

/// Los vértices alcanzables desde `s` en la red residual final, de menor a mayor.
pub fn lado_del_origen(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> Vec<usize> {
    let _ = (n, t, aristas);
    vec![s]
}

/// Cuántos pares persona-turno se pueden formar como máximo.
pub fn asignacion_maxima(personas: usize, turnos: usize, pares: &[(usize, usize)]) -> i64 {
    // Escribe aquí: construye la red s → personas → turnos → t con capacidades 1.
    let _ = (personas, turnos, pares);
    0
}
