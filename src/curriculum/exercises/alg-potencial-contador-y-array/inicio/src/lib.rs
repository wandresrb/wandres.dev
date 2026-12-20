//! El contador binario y el array que duplica, con su potencial.

pub struct Paso {
    pub real: i64,
    pub potencial: i64,
    pub amortizado: i64,
}

#[derive(Default)]
pub struct Contador {
    bits: Vec<bool>,
}

impl Contador {
    /// Suma 1. El potencial es el número de bits en 1.
    pub fn incrementar(&mut self) -> Paso {
        // Escribe aquí.
        Paso { real: 0, potencial: self.bits.len() as i64, amortizado: 0 }
    }
}

#[derive(Default)]
pub struct Arreglo {
    n: i64,
    c: i64,
}

impl Arreglo {
    /// Añade un valor. El potencial es 2n − c.
    pub fn push(&mut self) -> Paso {
        // Escribe aquí.
        Paso { real: 0, potencial: 2 * self.n - self.c, amortizado: 0 }
    }
}
