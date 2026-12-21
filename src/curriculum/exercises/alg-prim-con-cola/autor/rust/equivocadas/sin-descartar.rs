// concepto: prim
// error: prioridad-cambia-sola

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
        if false {
            continue;
        }
        dentro[v] = true;
        arbol.push((u, v, p));
        for &(x, q) in &vecinos[v] {
            if !dentro[x] && arbol.len() < 3 * n {
                cola.push(Reverse((q, x, v)));
            }
        }
    }
    arbol
}
