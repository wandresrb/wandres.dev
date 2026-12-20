// concepto: costo-amortizado
// error: crecer-de-uno-da-igual

#[derive(Default)]
pub struct Vector {
    bloque: Box<[i64]>,
    longitud: usize,
    copias: u64,
}

impl Vector {
    fn realocar(&mut self, nueva: usize) {
        let mut nuevo = vec![0; nueva].into_boxed_slice();
        for i in 0..self.longitud {
            nuevo[i] = self.bloque[i];
            self.copias += 1;
        }
        self.bloque = nuevo;
    }

    pub fn agregar(&mut self, x: i64) {
        if self.longitud == self.capacidad() {
            let nueva = if self.capacidad() == 0 { 1 } else { self.capacidad() + 1 };
            self.realocar(nueva);
        }
        self.bloque[self.longitud] = x;
        self.longitud += 1;
    }

    pub fn reservar(&mut self, n: usize) {
        if n > self.capacidad() {
            self.realocar(n);
        }
    }

    pub fn leer(&self, i: usize) -> Option<i64> {
        if i < self.longitud { Some(self.bloque[i]) } else { None }
    }

    pub fn capacidad(&self) -> usize {
        self.bloque.len()
    }

    pub fn longitud(&self) -> usize {
        self.longitud
    }

    pub fn copias(&self) -> u64 {
        self.copias
    }
}
