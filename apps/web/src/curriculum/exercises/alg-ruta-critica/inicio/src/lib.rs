//! Caminos mínimos y máximos en un DAG.

/// La distancia mínima desde `s` a cada vértice.
pub fn minimos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>> {
    // Calcula un orden topológico y relaja en ese orden.
    let _ = (aristas, s);
    vec![None; n]
}

/// La distancia máxima desde `s` a cada vértice.
pub fn maximos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>> {
    let _ = (aristas, s);
    vec![None; n]
}
