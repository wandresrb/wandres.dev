//! Min-heap sobre un array (H1). Los hijos de `i` están en `2i + 1` y `2i + 2`.
//!
//! No uses `BinaryHeap`. Corre los tests con `cargo test`.

pub struct Heap {
    datos: Vec<i32>,
}

impl Heap {
    pub fn new() -> Self {
        Self { datos: Vec::new() }
    }

    pub fn push(&mut self, _v: i32) {
        // Escribe aquí: añade al final y sube mientras sea menor que su padre.
    }

    /// El menor, o `None` si está vacío.
    pub fn pop(&mut self) -> Option<i32> {
        // Escribe aquí: el último pasa a la raíz y baja con el hijo menor.
        None
    }

    pub fn len(&self) -> usize {
        self.datos.len()
    }

    pub fn is_empty(&self) -> bool {
        self.datos.is_empty()
    }
}

impl Default for Heap {
    fn default() -> Self {
        Self::new()
    }
}
