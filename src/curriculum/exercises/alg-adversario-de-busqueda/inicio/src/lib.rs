//! Un adversario para la búsqueda: responde sin haber fijado el número.

pub struct Adversario {
    lo: u64,
    hi: u64,
}

impl Adversario {
    pub fn new(n: u64) -> Self {
        Self { lo: 0, hi: n - 1 }
    }

    /// Responde a «¿x ≤ m?» y se queda con el lado más grande.
    pub fn pregunta(&mut self, m: u64) -> bool {
        // Escribe aquí la regla.
        m >= self.hi
    }

    pub fn vivos(&self) -> u64 {
        self.hi - self.lo + 1
    }
}

/// ⌈log₂ n⌉, sin usar f64.
pub fn preguntas_minimas(n: u64) -> u32 {
    // Escribe aquí.
    let _ = n;
    0
}
