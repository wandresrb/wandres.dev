// concepto: bellman-ford
// error: bellman-ford-sin-pasada-extra

fn relajar(d: &mut [Option<i64>], aristas: &[(usize, usize, i64)]) -> bool {
    let mut cambio = false;
    for &(u, v, p) in aristas {
        if let Some(du) = d[u] {
            if d[v].is_none_or(|dv| du + p < dv) {
                d[v] = Some(du + p);
                cambio = true;
            }
        }
    }
    cambio
}

pub fn bellman_ford(
    n: usize,
    aristas: &[(usize, usize, i64)],
    origen: usize,
) -> (Vec<Vec<Option<i64>>>, bool) {
    let mut d = vec![None; n];
    d[origen] = Some(0);
    let mut pasadas = Vec::new();
    for _ in 1..n {
        relajar(&mut d, aristas);
        pasadas.push(d.clone());
    }
    let ciclo = false;
    (pasadas, ciclo)
}
