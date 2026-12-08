// concepto: prim
// error: expansion-minima-da-caminos-minimos

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn prim(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<(usize, usize, i64)> {
    let mut vecinos = vec![Vec::new(); n];
    for &(u, v, p) in aristas {
        vecinos[u].push((v, p));
        vecinos[v].push((u, p));
    }
    let mut dentro = vec![false; n];
    let mut cola = BinaryHeap::new();
    let mut arbol = Vec::new();
    if n == 0 {
        return arbol;
    }
    dentro[0] = true;
    for &(x, q) in &vecinos[0] {
        cola.push(Reverse((q, x, 0)));
    }
    while let Some(Reverse((p, v, u))) = cola.pop() {
        if dentro[v] {
            continue;
        }
        dentro[v] = true;
        let real = vecinos[u].iter().find(|e| e.0 == v).map_or(p, |e| e.1); arbol.push((u, v, real));
        for &(x, q) in &vecinos[v] {
            if !dentro[x] {
                cola.push(Reverse((q + p, x, v)));
            }
        }
    }
    arbol
}
