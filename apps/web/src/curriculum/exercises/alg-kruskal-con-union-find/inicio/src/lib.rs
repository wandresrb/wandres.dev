//! Union-find con unión por rango y compresión de caminos, y Kruskal.

pub struct UnionFind {
    padre: Vec<usize>,
    rango: Vec<u32>,
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        Self { padre: (0..n).collect(), rango: vec![0; n] }
    }

    /// La raíz de `x`, comprimiendo el camino.
    pub fn find(&mut self, x: usize) -> usize {
        // Escribe aquí la búsqueda de la raíz y la compresión.
        x
    }

    /// Une los grupos de `a` y `b` por rango. `false` si ya estaban juntos.
    pub fn une(&mut self, a: usize, b: usize) -> bool {
        // Escribe aquí la unión por rango. En un empate queda la raíz de `a`.
        let _ = (a, b, &self.rango);
        false
    }

    pub fn padres(&self) -> &[usize] {
        &self.padre
    }
}

/// El peso y las aristas aceptadas, en orden de revisión por (peso, u, v).
pub fn kruskal(n: usize, aristas: &[(usize, usize, i64)]) -> (i64, Vec<(usize, usize, i64)>) {
    // Escribe aquí: ordena y acepta lo que `une` deja unir.
    let _ = (n, aristas);
    (0, Vec::new())
}
