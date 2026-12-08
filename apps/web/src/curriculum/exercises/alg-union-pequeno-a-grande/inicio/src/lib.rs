//! Conjuntos con etiquetas: se reescribe siempre el más pequeño.

pub struct Etiquetas {
    etiqueta: Vec<usize>,
}

impl Etiquetas {
    pub fn nuevo(n: usize) -> Self {
        Self { etiqueta: (0..n).collect() }
    }

    /// Une los conjuntos de `a` y `b`, y devuelve las etiquetas reescritas.
    pub fn unir(&mut self, a: usize, b: usize) -> u64 {
        // Escribe aquí: reescribe el conjunto más pequeño; con empate, el de b.
        let _ = (a, b);
        0
    }

    pub fn juntos(&self, a: usize, b: usize) -> bool {
        self.etiqueta[a] == self.etiqueta[b]
    }

    /// La suma, sobre cada elemento x, de log₂(n / tam(x)).
    pub fn potencial(&self) -> f64 {
        // Escribe aquí.
        0.0
    }
}
