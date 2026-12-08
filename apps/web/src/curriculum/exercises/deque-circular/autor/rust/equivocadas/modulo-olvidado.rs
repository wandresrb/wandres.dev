// concepto: buffer-circular
// error: modulo-olvidado

pub struct Deque {
    celdas: Vec<i64>,
    inicio: usize,
    longitud: usize,
}

impl Default for Deque {
    fn default() -> Self {
        Self { celdas: vec![0; 4], inicio: 0, longitud: 0 }
    }
}

impl Deque {
    fn crecer_si_hace_falta(&mut self) {
        let c = self.celdas.len();
        if self.longitud < c {
            return;
        }
        let mut nuevo = vec![0; 2 * c];
        for i in 0..self.longitud {
            nuevo[i] = self.celdas[(self.inicio + i) % c];
        }
        self.celdas = nuevo;
        self.inicio = 0;
    }

    pub fn frente(&mut self, x: i64) {
        self.crecer_si_hace_falta();
        let c = self.celdas.len();
        self.inicio = (self.inicio + c - 1) % c;
        self.celdas[self.inicio] = x;
        self.longitud += 1;
    }

    pub fn atras(&mut self, x: i64) {
        self.crecer_si_hace_falta();
        let c = self.celdas.len();
        self.celdas[(self.inicio + self.longitud) % c] = x;
        self.longitud += 1;
    }

    pub fn quitar_frente(&mut self) -> Option<i64> {
        if self.longitud == 0 {
            return None;
        }
        let x = self.celdas[self.inicio];
        self.inicio = if self.inicio + 1 < self.celdas.len() { self.inicio + 1 } else { self.inicio };
        self.longitud -= 1;
        Some(x)
    }

    pub fn quitar_atras(&mut self) -> Option<i64> {
        if self.longitud == 0 {
            return None;
        }
        self.longitud -= 1;
        Some(self.celdas[(self.inicio + self.longitud) % self.celdas.len()])
    }

    pub fn leer(&self, i: usize) -> Option<i64> {
        if i >= self.longitud {
            return None;
        }
        Some(self.celdas[(self.inicio + i) % self.celdas.len()])
    }

    pub fn len(&self) -> usize {
        self.longitud
    }

    pub fn inicio(&self) -> usize {
        self.inicio
    }

    pub fn capacidad(&self) -> usize {
        self.celdas.len()
    }
}
