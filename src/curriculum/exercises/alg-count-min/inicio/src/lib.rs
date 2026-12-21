//! Count-Min: d filas de w contadores.

pub struct CountMin {
    w: usize,
    filas: Vec<Vec<u64>>,
}

impl CountMin {
    pub fn new(w: usize, d: usize) -> Self {
        Self { w, filas: vec![vec![0; w]; d] }
    }

    /// La celda de `x` en la fila `i`. No la cambies.
    fn celda(&self, i: usize, x: u64) -> usize {
        let (a, b) = (3 + 2 * i as u128, 1 + 5 * i as u128);
        (((a * x as u128 + b) % 1_000_003) % self.w as u128) as usize
    }

    pub fn sumar(&mut self, x: u64, c: u64) {
        // Escribe aquí: suma c en una celda de cada fila.
        let _ = (x, c);
    }

    pub fn consulta(&self, x: u64) -> u64 {
        // Escribe aquí: el mínimo de las celdas de x.
        let _ = x;
        0
    }
}
