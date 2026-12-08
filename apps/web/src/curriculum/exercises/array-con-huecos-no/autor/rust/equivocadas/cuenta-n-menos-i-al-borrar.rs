// concepto: desplazar-al-insertar
// error: cuenta-n-menos-i-al-borrar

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
        if i > self.longitud || self.longitud == CAPACIDAD {
            return false;
        }
        let mut j = self.longitud;
        while j > i {
            self.celdas[j] = self.celdas[j - 1];
            self.movidos += 1;
            j -= 1;
        }
        self.celdas[i] = x;
        self.longitud += 1;
        true
    }

    pub fn borrar(&mut self, i: usize) -> Option<i64> {
        if i >= self.longitud {
            return None;
        }
        let v = self.celdas[i];
        for j in i..self.longitud - 1 {
            self.celdas[j] = self.celdas[j + 1];
            self.movidos += 1;
        }
        self.movidos += 1;
        self.longitud -= 1;
        Some(v)
    }

    pub fn movidos(&self) -> u64 {
        self.movidos
    }

    pub fn direccion(&self, base: i64, tam: i64, i: i64) -> i64 {
        base + i * tam
    }

    pub fn valores(&self) -> &[i64] {
        &self.celdas[..self.longitud]
    }
}
