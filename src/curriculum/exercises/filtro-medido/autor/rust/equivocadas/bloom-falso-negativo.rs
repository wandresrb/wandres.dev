// concepto: filtro-de-bloom
// error: bloom-falso-negativo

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
        (h1.wrapping_add(i.wrapping_mul(h2)) % self.bits.len() as u64) as usize
    }

    pub fn anadir(&mut self, c: u64) {
        let h1 = mezcla(c);
        let h2 = mezcla(h1) | 1;
        for i in 0..self.k - 1 {
            let p = self.posicion(h1, h2, i);
            self.bits[p] = true;
        }
    }

    pub fn quiza(&self, c: u64) -> bool {
        let h1 = mezcla(c);
        let h2 = mezcla(h1) | 1;
        (0..self.k).all(|i| self.bits[self.posicion(h1, h2, i)])
    }

    pub fn unos(&self) -> usize {
        self.bits.iter().filter(|b| **b).count()
    }
}
