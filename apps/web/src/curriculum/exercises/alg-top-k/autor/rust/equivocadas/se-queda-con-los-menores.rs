// concepto: top-k
// error: top-k-con-heap-maximo

pub struct Top {
    k: usize,
    datos: Vec<i32>,
}

impl Top {
    pub fn nuevo(k: usize) -> Self {
        Self { k, datos: Vec::new() }
    }

    pub fn ver(&mut self, v: i32) {
        if self.datos.len() < self.k {
            self.datos.push(v);
            let mut i = self.datos.len() - 1;
            while i > 0 && self.datos[(i - 1) / 2] > self.datos[i] {
                self.datos.swap((i - 1) / 2, i);
                i = (i - 1) / 2;
            }
        } else if v < self.datos[0] {
            self.datos[0] = v;
            self.bajar();
        }
    }

    fn bajar(&mut self) {
        let n = self.datos.len();
        let mut i = 0;
        while 2 * i + 1 < n {
            let mut m = 2 * i + 1;
            if m + 1 < n && self.datos[m + 1] < self.datos[m] {
                m += 1;
            }
            if self.datos[i] <= self.datos[m] {
                return;
            }
            self.datos.swap(i, m);
            i = m;
        }
    }

    pub fn heap(&self) -> &[i32] {
        &self.datos
    }

    pub fn mayores(&self) -> Vec<i32> {
        let mut v = self.datos.clone();
        v.sort_by(|a, b| b.cmp(a));
        v
    }
}
