// concepto: segment-tree
// error: recalcula-el-rango

#[derive(Default)]
pub struct Arbol {
    t: Vec<i64>,
    n: usize,
    visitas: u64,
}

impl Arbol {
    pub fn construir(valores: &[i64]) -> Self {
        let n = valores.len().next_power_of_two();
        let mut t = vec![0; 2 * n];
        t[n..n + valores.len()].copy_from_slice(valores);
        for i in (1..n).rev() {
            t[i] = t[2 * i] + t[2 * i + 1];
        }
        Self { t, n, visitas: 0 }
    }

    pub fn cambiar(&mut self, i: usize, v: i64) {
        let mut p = i + self.n;
        self.t[p] = v;
        while p > 1 {
            p /= 2;
            self.t[p] = self.t[2 * p] + self.t[2 * p + 1];
        }
    }

    pub fn suma(&mut self, x: usize, y: usize) -> i64 {
        let total: i64 = self.t[x + self.n..y + self.n].iter().sum();
        self.visitas += (y - x) as u64;
        if self.n > 0 {
            return total;
        }
        let (mut a, mut b, mut s) = (x + self.n, y + self.n, 0);
        while a < b {
            if a % 2 == 1 {
                s += self.t[a];
                self.visitas += 1;
                a += 1;
            }
            if b % 2 == 1 {
                b -= 1;
                s += self.t[b];
                self.visitas += 1;
            }
            a /= 2;
            b /= 2;
        }
        s
    }

    pub fn visitas(&self) -> u64 {
        self.visitas
    }
}
