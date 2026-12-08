// concepto: reduccion
// error: la-reduccion-no-cuenta-su-costo

pub fn expandir(n: usize, aristas: &[(usize, usize, u32)]) -> (usize, Vec<(usize, usize)>) {
    let mut vertices = n;
    let mut nuevas = Vec::new();
    for &(u, v, p) in aristas {
        let mut actual = u; vertices = n;
        for _ in 1..p {
            nuevas.push((actual, vertices));
            actual = vertices;
            vertices += 1;
        }
        nuevas.push((actual, v));
    }
    (nuevas.iter().map(|e| e.0.max(e.1) + 1).max().unwrap_or(n).max(n), nuevas)
}
