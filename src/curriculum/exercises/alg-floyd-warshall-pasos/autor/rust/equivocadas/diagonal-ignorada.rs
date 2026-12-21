// concepto: todos-los-pares
// error: floyd-warshall-no-admite-negativos

pub type Matriz = Vec<Vec<Option<i64>>>;

pub fn floyd_warshall(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<Matriz> {
    let mut d: Matriz = vec![vec![None; n]; n];
    for v in 0..n {
        d[v][v] = Some(0);
    }
    for &(u, v, p) in aristas {
        if d[u][v].is_none_or(|x| p < x) {
            d[u][v] = Some(p);
        }
    }
    let mut pasos = Vec::new();
    for k in 0..n {
        for i in 0..n {
            for j in 0..n {
                if let (Some(a), Some(b)) = (d[i][k], d[k][j]) {
                    if d[i][j].is_none_or(|x| a + b < x) {
                        d[i][j] = Some(a + b);
                    }
                }
            }
        }
        pasos.push(d.clone());
    }
    pasos
}

pub fn hay_ciclo_negativo(d: &Matriz) -> bool {
    d.iter().flatten().flatten().any(|&x| x < 0)
}
