// concepto: bfs
// error: pila-y-cola-dan-lo-mismo

use std::collections::VecDeque;

pub struct Grafo {
    vecinos: Vec<Vec<usize>>,
}

pub struct Recorrido {
    pub orden: Vec<usize>,
    pub dist: Vec<Option<usize>>,
    pub padre: Vec<Option<usize>>,
    pub pico: usize,
}

impl Grafo {
    pub fn nuevo(n: usize) -> Self {
        Self { vecinos: vec![Vec::new(); n] }
    }

    pub fn arista(&mut self, a: usize, b: usize) {
        self.vecinos[a].push(b);
        self.vecinos[b].push(a);
    }

    pub fn bfs(&self, s: usize) -> Recorrido {
        let n = self.vecinos.len();
        let mut r = Recorrido { orden: Vec::new(), dist: vec![None; n], padre: vec![None; n], pico: 1 };
        let mut cola = VecDeque::new();
        r.dist[s] = Some(0);
        cola.push_back(s);
        while let Some(u) = cola.pop_back() {
            r.orden.push(u);
            let mut vs = self.vecinos[u].clone();
            vs.sort();
            for v in vs {
                if r.dist[v].is_none() {
                    r.dist[v] = r.dist[u].map(|d| d + 1);
                    r.padre[v] = Some(u);
                    cola.push_back(v);
                }
            }
            r.pico = r.pico.max(cola.len());
        }
        r
    }
}

impl Recorrido {
    pub fn camino(&self, t: usize) -> Option<Vec<usize>> {
        self.dist[t]?;
        let mut c = vec![t];
        let mut v = t;
        while let Some(p) = self.padre[v] {
            c.push(p);
            v = p;
        }
        c.reverse();
        Some(c)
    }
}
