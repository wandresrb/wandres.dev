// concepto: prim
// error: prim-elige-la-mas-barata-del-grafo

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn prim(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<(usize, usize, i64)> {
    let mut orden = aristas.to_vec(); orden.sort_by_key(|&(u, v, p)| (p, u, v)); let mut g: Vec<usize> = (0..n).collect(); fn r(g: &mut Vec<usize>, x: usize) -> usize { if g[x] != x { let y = g[x]; let z = r(g, y); g[x] = z; } g[x] } let mut t = Vec::new(); for (u, v, p) in orden { let (a, b) = (r(&mut g, u), r(&mut g, v)); if a != b { g[a] = b; t.push((u, v, p)); } } if n > 0 { return t; } let mut vecinos = vec![Vec::new(); n];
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
        arbol.push((u, v, p));
        for &(x, q) in &vecinos[v] {
            if !dentro[x] {
                cola.push(Reverse((q, x, v)));
            }
        }
    }
    arbol
}
