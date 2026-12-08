// concepto: hashing-de-cadenas
// error: resta-sin-peso

#[derive(Default)]
pub struct Buscador {
    b: u64,
    m: u64,
    confirmaciones: u64,
}

impl Buscador {
    pub fn nuevo(b: u64, m: u64) -> Self {
        Self { b, m, confirmaciones: 0 }
    }

    pub fn hash(&self, s: &[u8]) -> u64 {
        s.iter().fold(0, |h, c| (h * self.b + *c as u64) % self.m)
    }

    pub fn buscar(&mut self, t: &[u8], p: &[u8]) -> Vec<usize> {
        let mut out = Vec::new();
        let l = p.len();
        if l > t.len() {
            return out;
        }
        let peso = (1..l).fold(1, |a, _| a * self.b % self.m);
        let hp = self.hash(p);
        let mut h = self.hash(&t[..l]);
        for i in 0..=t.len() - l {
            if h == hp {
                self.confirmaciones += 1;
                if &t[i..i + l] == p {
                    out.push(i);
                }
            }
            if i + l < t.len() {
                let sale = t[i] as u64 % self.m;
                h = ((h + self.m - sale) * self.b + t[i + l] as u64) % self.m;
            }
        }
        out
    }

    pub fn confirmaciones(&self) -> u64 {
        self.confirmaciones
    }
}
