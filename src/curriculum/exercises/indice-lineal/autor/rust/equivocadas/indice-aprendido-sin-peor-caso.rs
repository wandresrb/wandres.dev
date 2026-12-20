// concepto: indice-aprendido
// error: indice-aprendido-sin-peor-caso

#[derive(Default)]
pub struct Indice {
    claves: Vec<i64>,
    a: f64,
    b: f64,
    error: usize,
    comparaciones: u64,
}

impl Indice {
    pub fn entrenar(claves: Vec<i64>) -> Self {
        let n = claves.len();
        let mut i = Self { claves, ..Self::default() };
        if n > 1 {
            let (p, u) = (i.claves[0] as f64, i.claves[n - 1] as f64);
            i.a = (n - 1) as f64 / (u - p);
            i.b = -i.a * p;
        }
        i.error = (0..n).map(|j| i.predecir(i.claves[j]).abs_diff(j)).max().unwrap_or(0);
        i
    }

    pub fn predecir(&self, k: i64) -> usize {
        let p = (self.a * k as f64 + self.b).round();
        p.clamp(0.0, self.claves.len().saturating_sub(1) as f64) as usize
    }

    pub fn buscar(&mut self, k: i64) -> Option<usize> {
        if self.claves.is_empty() {
            return None;
        }
        let p = self.predecir(k);
        let mut lo = p.saturating_sub(1);
        let mut hi = (p + 2).min(self.claves.len());
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            self.comparaciones += 1;
            match self.claves[mid].cmp(&k) {
                std::cmp::Ordering::Equal => return Some(mid),
                std::cmp::Ordering::Less => lo = mid + 1,
                std::cmp::Ordering::Greater => hi = mid,
            }
        }
        None
    }

    pub fn error(&self) -> usize {
        self.error
    }

    pub fn comparaciones(&self) -> u64 {
        self.comparaciones
    }
}
