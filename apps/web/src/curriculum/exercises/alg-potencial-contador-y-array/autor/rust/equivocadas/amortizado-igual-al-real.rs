// concepto: metodo-del-potencial
// error: amortizado-es-costo-real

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
    fn phi(&self) -> i64 {
        self.bits.iter().filter(|&&b| b).count() as i64
    }

    pub fn incrementar(&mut self) -> Paso {
        let antes = self.phi();
        let mut i = 0;
        while i < self.bits.len() && self.bits[i] {
            self.bits[i] = false;
            i += 1;
        }
        if i == self.bits.len() {
            self.bits.push(true);
        } else {
            self.bits[i] = true;
        }
        let real = i as i64 + 1; let antes = self.phi();
        let potencial = self.phi();
        Paso { real, potencial, amortizado: real + potencial - antes }
    }
}

#[derive(Default)]
pub struct Arreglo {
    n: i64,
    c: i64,
}

impl Arreglo {
    fn phi(&self) -> i64 {
        2 * self.n - self.c
    }

    pub fn push(&mut self) -> Paso {
        let antes = self.phi();
        let real = if self.n == self.c {
            self.c = (2 * self.c).max(1);
            self.n + 1
        } else {
            1
        };
        self.n += 1;
        let potencial = self.phi();
        Paso { real, potencial, amortizado: real + potencial - antes }
    }
}
