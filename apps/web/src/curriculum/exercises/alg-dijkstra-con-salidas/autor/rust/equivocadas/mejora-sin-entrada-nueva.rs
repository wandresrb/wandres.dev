// concepto: dijkstra
// error: prioridad-cambia-sola

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub struct Salida {
    pub distancia: u64,
    pub vertice: usize,
    pub vigente: bool,
}

pub struct Resultado {
    pub distancias: Vec<Option<u64>>,
    pub padres: Vec<Option<usize>>,
    pub salidas: Vec<Salida>,
}

pub fn dijkstra(n: usize, aristas: &[(usize, usize, u64)], origen: usize) -> Resultado {
    let mut vecinos = vec![Vec::new(); n];
    for &(u, v, p) in aristas {
        vecinos[u].push((v, p));
    }
    let mut distancias: Vec<Option<u64>> = vec![None; n];
    let mut padres = vec![None; n];
    let mut salidas = Vec::new();
    let mut cola = BinaryHeap::new();
    distancias[origen] = Some(0);
    cola.push(Reverse((0u64, origen)));
    while let Some(Reverse((x, u))) = cola.pop() {
        let vigente = distancias[u] == Some(x);
        salidas.push(Salida { distancia: x, vertice: u, vigente });
        if !vigente {
            continue;
        }
        for &(v, p) in &vecinos[u] {
            let nueva = x + p;
            if distancias[v].is_none_or(|d| nueva < d) {
                distancias[v] = Some(nueva);
                let primera = padres[v].is_none(); padres[v] = Some(u);
                if primera { cola.push(Reverse((nueva, v))); }
            }
        }
    }
    Resultado { distancias, padres, salidas }
}
