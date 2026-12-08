//! Lista enlazada simple con cabeza y cola, sobre un Vec de nodos.

struct Nodo {
    valor: i64,
    siguiente: Option<usize>,
}

#[derive(Default)]
pub struct Lista {
    nodos: Vec<Nodo>,
    cabeza: Option<usize>,
    cola: Option<usize>,
}

impl Lista {
    fn nuevo(&mut self, valor: i64, siguiente: Option<usize>) -> usize {
        self.nodos.push(Nodo { valor, siguiente });
        self.nodos.len() - 1
    }

    pub fn al_inicio(&mut self, x: i64) {
        // Escribe aquí: el nuevo apunta a la cabeza; cuidado con la lista vacía
        todo!("escribe esta función")
    }

    pub fn al_final(&mut self, x: i64) {
        // Escribe aquí: engancha desde la cola y muévela
        todo!("escribe esta función")
    }

    pub fn quitar_inicio(&mut self) -> Option<i64> {
        // Escribe aquí: mueve la cabeza; si se vacía, la cola también
        todo!("escribe esta función")
    }

    pub fn insertar_tras(&mut self, v: i64, x: i64) -> bool {
        // Escribe aquí: busca v; si es el último, mueve la cola
        todo!("escribe esta función")
    }

    pub fn valores(&self) -> Vec<i64> {
        let mut out = Vec::new();
        let mut actual = self.cabeza;
        while let Some(i) = actual {
            out.push(self.nodos[i].valor);
            actual = self.nodos[i].siguiente;
        }
        out
    }

    pub fn ultimo(&self) -> Option<i64> {
        self.cola.map(|c| self.nodos[c].valor)
    }
}
