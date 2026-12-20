// concepto: reduccion
// error: bfs-sirve-con-pesos

pub fn expandir(n: usize, aristas: &[(usize, usize, u32)]) -> (usize, Vec<(usize, usize)>) {
    let mut vertices = n;
    let mut nuevas = Vec::new();
    for &(u, v, p) in aristas {
        let mut actual = u;
        for _ in 1..p.min(1) {
            nuevas.push((actual, vertices));
            actual = vertices;
            vertices += 1;
        }
        nuevas.push((actual, v));
    }
    (vertices, nuevas)
}
