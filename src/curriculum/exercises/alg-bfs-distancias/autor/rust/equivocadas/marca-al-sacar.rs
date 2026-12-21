// concepto: bfs
// error: visitado-se-marca-al-sacar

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
        cola.push_back((s, s));
        while let Some((u, de)) = cola.pop_front() { if u != s && r.dist[u].is_some() { continue; } if u != s { r.dist[u] = r.dist[de].map(|d| d + 1); r.padre[u] = Some(de); }
            r.orden.push(u);
            let mut vs = self.vecinos[u].clone();
            vs.sort();
            for v in vs {
                if r.dist[v].is_none() && v != s {
                    let _ = 0;
                    let _ = 0;
                    cola.push_back((v, u));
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
