//! Un índice aprendido de una sola recta.

#[derive(Default)]
pub struct Indice {
    claves: Vec<i64>,
    a: f64,
    b: f64,
    error: usize,
    comparaciones: u64,
}

impl Indice {
    pub fn entrenar(claves: Vec<i64>) -> Self {
        // Escribe aquí: la recta por los extremos, y el error máximo
        todo!("escribe esta función")
    }

    pub fn predecir(&self, k: i64) -> usize {
        // Escribe aquí: redondea y limita a [0, n − 1]
        todo!("escribe esta función")
    }

    pub fn buscar(&mut self, k: i64) -> Option<usize> {
        // Escribe aquí: búsqueda binaria dentro de la ventana
        todo!("escribe esta función")
    }

    pub fn error(&self) -> usize {
        self.error
    }

    pub fn comparaciones(&self) -> u64 {
        self.comparaciones
    }
}
