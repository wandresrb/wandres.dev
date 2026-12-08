//! Una deque sobre un anillo.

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
        // Escribe aquí: si está llena, copia en orden lógico al doble
        todo!("escribe esta función")
    }

    pub fn frente(&mut self, x: i64) {
        // Escribe aquí: inicio retrocede con la vuelta
        todo!("escribe esta función")
    }

    pub fn atras(&mut self, x: i64) {
        // Escribe aquí: escribe en (inicio + longitud) mod c
        todo!("escribe esta función")
    }

    pub fn quitar_frente(&mut self) -> Option<i64> {
        // Escribe aquí: lee y avanza inicio
        todo!("escribe esta función")
    }

    pub fn quitar_atras(&mut self) -> Option<i64> {
        // Escribe aquí: lee la última posición lógica
        todo!("escribe esta función")
    }

    pub fn leer(&self, i: usize) -> Option<i64> {
        // Escribe aquí: posición lógica
        todo!("escribe esta función")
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
