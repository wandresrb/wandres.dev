// concepto: argumento-del-adversario
// error: cota-de-algoritmo-es-del-problema

pub struct Adversario {
    lo: u64,
    hi: u64,
}

impl Adversario {
    pub fn new(n: u64) -> Self {
        Self { lo: 0, hi: n - 1 }
    }

    pub fn pregunta(&mut self, m: u64) -> bool {
        if m >= self.hi {
            return true;
        }
        if m < self.lo {
            return false;
        }
        let abajo = m - self.lo + 1;
        let arriba = self.hi - m;
        if abajo >= arriba {
            self.hi = m;
            true
        } else {
            self.lo = m + 1;
            false
        }
    }

    pub fn vivos(&self) -> u64 {
        self.hi - self.lo + 1
    }
}

pub fn preguntas_minimas(n: u64) -> u32 {
    let mut q = 0;
    let mut cabe = 1u64;
    while cabe * 2 <= n {
        cabe *= 2;
        q += 1;
    }
    q
}
