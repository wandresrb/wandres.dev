pub mod celdas;
pub mod session;

use celdas::Celdas;

pub struct Arreglo {
    celdas: Celdas,
    longitud: usize,
}

impl Arreglo {
    pub fn new(capacidad: usize) -> Self {
        Self { celdas: Celdas::nuevo(capacidad), longitud: 0 }
    }

    pub fn cargar(capacidad: usize, valores: &[i32]) -> Self {
        let mut celdas = Celdas::nuevo(capacidad);
        celdas.cargar(valores);
        Self { celdas, longitud: valores.len() }
    }

    pub fn len(&self) -> usize {
        self.longitud
    }

    pub fn is_empty(&self) -> bool {
        self.longitud == 0
    }

    pub fn get(&self, i: usize) -> Option<i32> {
        (i < self.longitud).then(|| self.celdas.leer(i))
    }

    pub fn slice(&self) -> Vec<i32> {
        (0..self.longitud).map(|i| self.celdas.leer(i)).collect()
    }

    pub fn insert(&mut self, i: usize, x: i32) -> bool {
        if i >= self.longitud || self.longitud == self.celdas.capacidad() {
            return false;
        }
        let mut j = self.longitud;
        while j > i {
            let v = self.celdas.leer(j - 1);
            self.celdas.escribir(j, v);
            j -= 1;
        }
        self.celdas.escribir(i, x);
        self.longitud += 1;
        true
    }

    pub fn remove(&mut self, i: usize) -> Option<i32> {
        if i >= self.longitud {
            return None;
        }
        let v = self.celdas.leer(i);
        for j in i + 1..self.longitud {
            let w = self.celdas.leer(j);
            self.celdas.escribir(j - 1, w);
        }
        self.longitud -= 1;
        Some(v)
    }
}
