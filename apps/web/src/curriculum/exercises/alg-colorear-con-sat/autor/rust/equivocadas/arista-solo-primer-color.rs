// concepto: reduccion
// error: la-reduccion-no-cuenta-su-costo

pub fn variable(v: usize, c: usize, k: usize) -> i32 {
    (v * k + c + 1) as i32
}

pub fn a_cnf(n: usize, aristas: &[(usize, usize)], k: usize) -> Vec<Vec<i32>> {
    let mut f = Vec::new();
    for v in 0..n {
        f.push((0..k).map(|c| variable(v, c, k)).collect());
        for c in 0..k {
            for d in c + 1..k {
                f.push(vec![-variable(v, c, k), -variable(v, d, k)]);
            }
        }
    }
    for &(u, v) in aristas.iter().take(1) {
        for c in 0..k {
            f.push(vec![-variable(u, c, k), -variable(v, c, k)]);
        }
    }
    f
}

pub fn decodifica(modelo: &[bool], n: usize, k: usize) -> Vec<usize> {
    (0..n)
        .map(|v| (0..k).find(|&c| modelo[variable(v, c, k) as usize]).unwrap_or(k))
        .collect()
}

pub fn verifica(n: usize, aristas: &[(usize, usize)], k: usize, colores: &[usize]) -> bool {
    colores.len() == n
        && colores.iter().all(|&c| c < k)
        && aristas.iter().all(|&(a, b)| colores[a] != colores[b])
}
