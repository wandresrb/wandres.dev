// concepto: streaming
// error: count-min-subestima

pub struct CountMin {
    w: usize,
    filas: Vec<Vec<u64>>,
}

impl CountMin {
    pub fn new(w: usize, d: usize) -> Self {
        Self { w, filas: vec![vec![0; w]; d] }
    }

    fn celda(&self, i: usize, x: u64) -> usize {
        let (a, b) = (3 + 2 * i as u128, 1 + 5 * i as u128);
        (((a * x as u128 + b) % 1_000_003) % self.w as u128) as usize
    }

    pub fn sumar(&mut self, x: u64, c: u64) {
        for i in 0..self.filas.len() {
            let j = self.celda(i, x);
            self.filas[i][j] += c;
        }
    }

    pub fn consulta(&self, x: u64) -> u64 {
        (0..self.filas.len())
            .map(|i| { let f = &self.filas[i]; let media = f.iter().sum::<u64>() / f.len() as u64; f[self.celda(i, x)].saturating_sub(media) })
            .min()
            .unwrap_or(0)
    }
}
