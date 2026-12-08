//! Una caché LRU: tabla hash más lista doble por índices.

use std::collections::HashMap;

struct Nodo {
    clave: i64,
    valor: i64,
    anterior: Option<usize>,
    siguiente: Option<usize>,
}

#[derive(Default)]
pub struct Cache {
    capacidad: usize,
    tabla: HashMap<i64, usize>,
    nodos: Vec<Nodo>,
    cabeza: Option<usize>,
    cola: Option<usize>,
    expulsadas: u64,
}

impl Cache {
    pub fn nueva(capacidad: usize) -> Self {
        Self { capacidad, ..Self::default() }
    }

    fn soltar(&mut self, n: usize) {
        // Escribe aquí: desengancha el nodo de la lista
        todo!("escribe esta función")
    }

    fn a_la_cabeza(&mut self, n: usize) {
        // Escribe aquí: engancha el nodo como el más reciente
        todo!("escribe esta función")
    }

    pub fn leer(&mut self, k: i64) -> Option<i64> {
        // Escribe aquí: busca en la tabla y mueve a la cabeza
        todo!("escribe esta función")
    }

    pub fn poner(&mut self, k: i64, v: i64) {
        // Escribe aquí: actualiza, o expulsa de la lista y de la tabla e inserta
        todo!("escribe esta función")
    }

    pub fn orden(&self) -> Vec<i64> {
        let mut out = Vec::new();
        let mut a = self.cabeza;
        while let Some(n) = a {
            out.push(self.nodos[n].clave);
            a = self.nodos[n].siguiente;
        }
        out
    }

    pub fn expulsadas(&self) -> u64 {
        self.expulsadas
    }
}
