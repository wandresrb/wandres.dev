//! Un filtro de Bloom con doble hash.

/// Un hash de 64 bits (SplitMix64).
pub fn mezcla(x: u64) -> u64 {
    let x = x.wrapping_add(0x9E3779B97F4A7C15);
    let x = (x ^ (x >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
    let x = (x ^ (x >> 27)).wrapping_mul(0x94D049BB133111EB);
    x ^ (x >> 31)
}

#[derive(Default)]
pub struct Filtro {
    bits: Vec<bool>,
    k: u64,
}

impl Filtro {
    pub fn nuevo(m: u64, k: u64) -> Self {
        Self { bits: vec![false; m as usize], k }
    }

    fn posicion(&self, h1: u64, h2: u64, i: u64) -> usize {
        // Escribe aquí: (h1 + i · h2) mod m, dando la vuelta en u64
        todo!("escribe esta función")
    }

    pub fn anadir(&mut self, c: u64) {
        // Escribe aquí: pon los k bits
        todo!("escribe esta función")
    }

    pub fn quiza(&self, c: u64) -> bool {
        // Escribe aquí: todos a 1
        todo!("escribe esta función")
    }

    pub fn unos(&self) -> usize {
        self.bits.iter().filter(|b| **b).count()
    }
}
