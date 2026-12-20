//! Una pila sobre un vector, y para qué sirve.

#[derive(Default)]
pub struct Pila {
    datos: Vec<i64>,
}

impl Pila {
    pub fn push(&mut self, x: i64) {
        // Escribe aquí: pon x al final
        todo!("escribe esta función")
    }

    pub fn pop(&mut self) -> Option<i64> {
        // Escribe aquí: quita el último
        todo!("escribe esta función")
    }

    pub fn tope(&self) -> Option<i64> {
        // Escribe aquí: mira el último
        todo!("escribe esta función")
    }

    pub fn len(&self) -> usize {
        self.datos.len()
    }
}

pub fn equilibrado(texto: &str) -> bool {
    // Escribe aquí: cada cierre debe coincidir con el tope
    todo!("escribe esta función")
}
