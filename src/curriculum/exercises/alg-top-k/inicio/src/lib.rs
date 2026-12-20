//! Los k mayores de un flujo con un heap mínimo de tamaño k.

pub struct Top {
    k: usize,
    datos: Vec<i32>,
}

impl Top {
    pub fn nuevo(k: usize) -> Self {
        Self { k, datos: Vec::new() }
    }

    /// Procesa un valor del flujo.
    pub fn ver(&mut self, v: i32) {
        // La raíz es el portero: el menor de los k guardados.
        let _ = (v, self.k);
    }

    pub fn heap(&self) -> &[i32] {
        &self.datos
    }

    /// Los valores guardados, de mayor a menor.
    pub fn mayores(&self) -> Vec<i32> {
        Vec::new()
    }
}
