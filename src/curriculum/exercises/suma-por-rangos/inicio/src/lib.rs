//! Un segment tree de sumas en un array.

#[derive(Default)]
pub struct Arbol {
    t: Vec<i64>,
    n: usize,
    visitas: u64,
}

impl Arbol {
    pub fn construir(valores: &[i64]) -> Self {
        // Escribe aquí: hojas en n..2n y nodos internos de abajo arriba
        todo!("escribe esta función")
    }

    pub fn cambiar(&mut self, i: usize, v: i64) {
        // Escribe aquí: escribe la hoja y sube
        todo!("escribe esta función")
    }

    pub fn suma(&mut self, x: usize, y: usize) -> i64 {
        // Escribe aquí: el bucle del tema; cuenta cada celda que lees
        todo!("escribe esta función")
    }

    pub fn visitas(&self) -> u64 {
        self.visitas
    }
}
