//! BFS sobre listas de adyacencia.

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

    /// Añade una arista no dirigida.
    pub fn arista(&mut self, a: usize, b: usize) {
        let _ = (a, b);
    }

    /// Recorre por capas desde `s`.
    pub fn bfs(&self, s: usize) -> Recorrido {
        // Usa VecDeque y marca cada vértice al meterlo.
        let n = self.vecinos.len();
        let _ = s;
        Recorrido { orden: Vec::new(), dist: vec![None; n], padre: vec![None; n], pico: 0 }
    }
}

impl Recorrido {
    /// Los vértices del origen a `t`, o `None` si no se alcanza.
    pub fn camino(&self, t: usize) -> Option<Vec<usize>> {
        let _ = t;
        None
    }
}
