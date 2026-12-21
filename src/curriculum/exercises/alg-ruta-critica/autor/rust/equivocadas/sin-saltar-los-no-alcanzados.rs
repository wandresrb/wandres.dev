// concepto: caminos-en-dag
// error: orden-de-calculo-arbitrario

fn orden(n: usize, vecinos: &[Vec<(usize, i64)>]) -> Vec<usize> {
    fn visitar(u: usize, vecinos: &[Vec<(usize, i64)>], visto: &mut [bool], salida: &mut Vec<usize>) {
        visto[u] = true;
        for &(v, _) in &vecinos[u] {
            if !visto[v] {
                visitar(v, vecinos, visto, salida);
            }
        }
        salida.push(u);
    }
    let mut visto = vec![false; n];
    let mut salida = Vec::new();
    for u in 0..n {
        if !visto[u] {
            visitar(u, vecinos, &mut visto, &mut salida);
        }
    }
    salida.reverse();
    salida
}

fn caminos(
    n: usize,
    aristas: &[(usize, usize, i64)],
    s: usize,
    mejor: fn(i64, i64) -> bool,
) -> Vec<Option<i64>> {
    let mut vecinos = vec![Vec::new(); n];
    for &(a, b, w) in aristas {
        vecinos[a].push((b, w));
    }
    let mut dist = vec![None; n];
    dist[s] = Some(0);
    for u in orden(n, &vecinos) {
        let d = dist[u].unwrap_or(0);
        for &(v, w) in &vecinos[u] {
            if dist[v].is_none_or(|actual| mejor(d + w, actual)) {
                dist[v] = Some(d + w);
            }
        }
    }
    dist
}

pub fn minimos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>> {
    caminos(n, aristas, s, |nuevo, actual| nuevo < actual)
}

pub fn maximos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>> {
    caminos(n, aristas, s, |nuevo, actual| nuevo > actual)
}
