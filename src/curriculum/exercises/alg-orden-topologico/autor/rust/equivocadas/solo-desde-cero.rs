// concepto: orden-topologico
// error: dfs-desde-un-solo-origen

fn visitar(u: usize, vecinos: &[Vec<usize>], estado: &mut [u8], salida: &mut Vec<usize>) -> bool {
    estado[u] = 1;
    for &v in &vecinos[u] {
        if estado[v] == 1 {
            return false;
        }
        if estado[v] == 0 && !visitar(v, vecinos, estado, salida) {
            return false;
        }
    }
    estado[u] = 2;
    salida.push(u);
    true
}

pub fn orden(n: usize, aristas: &[(usize, usize)]) -> Option<Vec<usize>> {
    let mut vecinos = vec![Vec::new(); n];
    for &(a, b) in aristas {
        vecinos[a].push(b);
    }
    for l in &mut vecinos {
        l.sort();
    }
    let mut estado = vec![0u8; n];
    let mut salida = Vec::new();
    for u in 0..n.min(1) {
        if estado[u] == 0 && !visitar(u, &vecinos, &mut estado, &mut salida) {
            return None;
        }
    }
    salida.reverse();
    Some(salida)
}
