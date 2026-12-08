//! Un trie sobre un Vec de nodos.

#[derive(Default, Clone)]
struct Nodo {
    hijos: [Option<usize>; 26],
    fin: bool,
    cuantas: usize,
}

pub struct Trie {
    nodos: Vec<Nodo>,
}

impl Default for Trie {
    fn default() -> Self {
        Self { nodos: vec![Nodo::default()] }
    }
}

impl Trie {
    fn bajar(&self, p: &str) -> Option<usize> {
        // Escribe aquí: sigue las letras desde la raíz
        todo!("escribe esta función")
    }

    pub fn contiene(&self, p: &str) -> bool {
        // Escribe aquí: el camino existe y tiene la marca
        todo!("escribe esta función")
    }

    pub fn con_prefijo(&self, p: &str) -> usize {
        // Escribe aquí: baja y lee cuantas
        todo!("escribe esta función")
    }

    pub fn insertar(&mut self, p: &str) -> bool {
        // Escribe aquí: crea lo que falte, suma cuantas por el camino y marca el fin
        todo!("escribe esta función")
    }

    pub fn nodos(&self) -> usize {
        self.nodos.len()
    }
}
