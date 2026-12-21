//! Un grafo dirigido en CSR.

#[derive(Default)]
pub struct Csr {
    inicio: Vec<usize>,
    destinos: Vec<usize>,
}

impl Csr {
    pub fn construir(v: usize, aristas: &[(usize, usize)]) -> Self {
        // Escribe aquí: conteo, suma acumulada y colocar
        todo!("escribe esta función")
    }

    pub fn vecinos(&self, u: usize) -> &[usize] {
        // Escribe aquí: el rango de u en destinos
        todo!("escribe esta función")
    }

    pub fn grado(&self, u: usize) -> usize {
        // Escribe aquí: sin recorrer
        todo!("escribe esta función")
    }

    pub fn hay_arista(&self, u: usize, v: usize) -> bool {
        // Escribe aquí: recorre los vecinos
        todo!("escribe esta función")
    }

    pub fn entran(&self, v: usize) -> Vec<usize> {
        // Escribe aquí: mira todo destinos, en orden de origen
        todo!("escribe esta función")
    }

    pub fn inicio(&self) -> &[usize] {
        &self.inicio
    }

    pub fn destinos(&self) -> &[usize] {
        &self.destinos
    }
}
