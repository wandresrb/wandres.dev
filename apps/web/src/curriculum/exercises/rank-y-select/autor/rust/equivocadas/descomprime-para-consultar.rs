// concepto: estructura-sucinta
// error: descomprime-para-consultar

use std::cell::Cell;

#[derive(Default)]
pub struct Bits {
    palabras: Vec<u64>,
    resumen: Vec<usize>,
    n: usize,
    pub lecturas: Cell<u64>,
}

impl Bits {
    pub fn construir(posiciones: &[usize], n: usize) -> Self {
        let mut palabras = vec![0u64; n / 64 + 1];
        for p in posiciones {
            palabras[p / 64] |= 1 << (p % 64);
        }
        let mut resumen = Vec::with_capacity(palabras.len());
        let mut s = 0;
        for w in &palabras {
            resumen.push(s);
            s += w.count_ones() as usize;
        }
        Self { palabras, resumen, n, lecturas: Cell::new(0) }
    }

    pub fn rank(&self, i: usize) -> usize {
        let (b, r) = (i / 64, i % 64);
        let mut s = 0;
        for w in &self.palabras[..b] {
            self.lecturas.set(self.lecturas.get() + 1);
            s += w.count_ones() as usize;
        }
        self.lecturas.set(self.lecturas.get() + 1);
        s + (self.palabras[b] & ((1u64 << r) - 1)).count_ones() as usize
    }

    pub fn select(&self, j: usize) -> Option<usize> {
        if self.rank(self.n) <= j {
            return None;
        }
        let (mut lo, mut hi) = (0, self.n);
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            if self.rank(mid + 1) > j {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        Some(lo)
    }
}
