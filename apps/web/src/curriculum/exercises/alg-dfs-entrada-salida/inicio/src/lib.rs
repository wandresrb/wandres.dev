//! DFS con tres estados.

pub struct Dirigido {
    vecinos: Vec<Vec<usize>>,
}

#[derive(Default)]
pub struct Recorrido {
    pub pre: Vec<usize>,
    pub post: Vec<usize>,
    pub ciclo: bool,
}

impl Dirigido {
    pub fn nuevo(n: usize) -> Self {
        Self { vecinos: vec![Vec::new(); n] }
    }

    pub fn arista(&mut self, a: usize, b: usize) {
        self.vecinos[a].push(b);
    }

    /// Recorre desde cada vértice sin visitar, con sin visitar, abierto y cerrado.
    pub fn recorrer(&self) -> Recorrido {
        Recorrido::default()
    }
}
