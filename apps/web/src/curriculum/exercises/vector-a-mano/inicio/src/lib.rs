//! Un vector dinámico sobre un bloque de tamaño fijo.

#[derive(Default)]
pub struct Vector {
    bloque: Box<[i64]>,
    longitud: usize,
    copias: u64,
}

impl Vector {
    fn realocar(&mut self, nueva: usize) {
        // Escribe aquí: reserva el bloque nuevo, copia y cuenta
        todo!("escribe esta función")
    }

    pub fn agregar(&mut self, x: i64) {
        // Escribe aquí: realoca si está lleno y escribe x
        todo!("escribe esta función")
    }

    pub fn reservar(&mut self, n: usize) {
        // Escribe aquí: realoca a n solo si n supera la capacidad
        todo!("escribe esta función")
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
