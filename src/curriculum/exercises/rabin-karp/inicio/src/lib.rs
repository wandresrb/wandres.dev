//! Rabin-Karp con un hash polinómico rodante.

#[derive(Default)]
pub struct Buscador {
    b: u64,
    m: u64,
    confirmaciones: u64,
}

impl Buscador {
    pub fn nuevo(b: u64, m: u64) -> Self {
        Self { b, m, confirmaciones: 0 }
    }

    pub fn hash(&self, s: &[u8]) -> u64 {
        // Escribe aquí: de izquierda a derecha, con módulo en cada paso
        todo!("escribe esta función")
    }

    pub fn buscar(&mut self, t: &[u8], p: &[u8]) -> Vec<usize> {
        // Escribe aquí: mueve la ventana y confirma cada coincidencia
        todo!("escribe esta función")
    }

    pub fn confirmaciones(&self) -> u64 {
        self.confirmaciones
    }
}
