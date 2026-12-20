//! Un diccionario sobre un array ordenado.

#[derive(Default)]
pub struct Diccionario {
    claves: Vec<i64>,
    comparaciones: u64,
}

impl Diccionario {
    pub fn posicion(&mut self, x: i64) -> usize {
        // Escribe aquí: búsqueda binaria con el intervalo [lo, hi)
        todo!("escribe esta función")
    }

    pub fn contiene(&mut self, x: i64) -> bool {
        // Escribe aquí: usa posicion
        todo!("escribe esta función")
    }

    pub fn insertar(&mut self, x: i64) -> bool {
        // Escribe aquí: sin repetidos
        todo!("escribe esta función")
    }

    pub fn borrar(&mut self, x: i64) -> bool {
        // Escribe aquí: solo si está
        todo!("escribe esta función")
    }

    pub fn rango(&mut self, a: i64, b: i64) -> usize {
        // Escribe aquí: dos búsquedas, sin recorrer
        todo!("escribe esta función")
    }

    pub fn comparaciones(&self) -> u64 {
        self.comparaciones
    }
}
