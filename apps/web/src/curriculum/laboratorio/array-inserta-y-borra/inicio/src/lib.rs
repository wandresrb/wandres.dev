//! Un arreglo de capacidad fija sobre `Celdas`. Añade `insert` y `remove`.
//!
//! No uses `Vec` ni `copy_within`: lee con `celdas.leer(i)` y escribe con `celdas.escribir(i, v)`.
//! No cambies `pub mod celdas;` ni `pub mod session;`.

pub mod celdas;
pub mod session;

use celdas::Celdas;

pub struct Arreglo {
    celdas: Celdas,
    longitud: usize,
}

impl Arreglo {
    /// Un arreglo vacío con `capacidad` celdas.
    pub fn new(capacidad: usize) -> Self {
        Self { celdas: Celdas::nuevo(capacidad), longitud: 0 }
    }

    /// Un arreglo de `capacidad` celdas que ya guarda `valores`. La carga no deja traza.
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

    /// Los valores en orden.
    pub fn slice(&self) -> Vec<i32> {
        (0..self.longitud).map(|i| self.celdas.leer(i)).collect()
    }

    /// Pone `x` en la posición `i` y desplaza los valores siguientes una celda a la derecha.
    /// `false`, sin tocar nada, si `i > longitud` o no queda capacidad.
    pub fn insert(&mut self, _i: usize, _x: i32) -> bool {
        // Escribe aquí.
        false
    }

    /// Quita el valor de la posición `i`, cierra el hueco y lo devuelve; `None` si `i` está fuera de rango.
    pub fn remove(&mut self, _i: usize) -> Option<i32> {
        // Escribe aquí.
        None
    }
}
