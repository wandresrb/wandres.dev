//! Bellman-Ford: pasadas sobre todas las aristas y una más para comprobar.

pub fn bellman_ford(
    n: usize,
    aristas: &[(usize, usize, i64)],
    origen: usize,
) -> (Vec<Vec<Option<i64>>>, bool) {
    // Escribe aquí las n − 1 pasadas y la pasada de comprobar.
    let _ = (aristas, origen);
    (vec![vec![None; n]; n - 1], false)
}
