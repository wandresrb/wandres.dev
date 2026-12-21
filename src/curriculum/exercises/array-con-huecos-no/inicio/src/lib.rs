//! Un array de capacidad fija, movido a mano.

const CAPACIDAD: usize = 8;

#[derive(Default)]
pub struct ArrayFijo {
    celdas: [i64; CAPACIDAD],
    longitud: usize,
    movidos: u64,
}

impl ArrayFijo {
    pub fn leer(&self, i: usize) -> Option<i64> {
        if i < self.longitud { Some(self.celdas[i]) } else { None }
    }

    pub fn insertar(&mut self, i: usize, x: i64) -> bool {
        // Escribe aquí: comprueba, corre desde el final y escribe x
        todo!("escribe esta función")
    }

    pub fn borrar(&mut self, i: usize) -> Option<i64> {
        // Escribe aquí: guarda el valor y corre los de detrás
        todo!("escribe esta función")
    }

    pub fn movidos(&self) -> u64 {
        self.movidos
    }

    pub fn direccion(&self, base: i64, tam: i64, i: i64) -> i64 {
        // Escribe aquí: base + i × tamaño
        todo!("escribe esta función")
    }

    pub fn valores(&self) -> &[i64] {
        &self.celdas[..self.longitud]
    }
}
