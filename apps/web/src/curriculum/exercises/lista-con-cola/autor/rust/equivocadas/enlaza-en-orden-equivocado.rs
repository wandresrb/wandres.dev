// concepto: lista-enlazada
// error: enlaza-en-orden-equivocado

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
        let n = self.nuevo(x, self.cabeza);
        self.cabeza = Some(n);
        if self.cola.is_none() {
            self.cola = Some(n);
        }
    }

    pub fn al_final(&mut self, x: i64) {
        let n = self.nuevo(x, None);
        match self.cola {
            Some(c) => self.nodos[c].siguiente = Some(n),
            None => self.cabeza = Some(n),
        }
        self.cola = Some(n);
    }

    pub fn quitar_inicio(&mut self) -> Option<i64> {
        let c = self.cabeza?;
        self.cabeza = self.nodos[c].siguiente;
        if self.cabeza.is_none() {
            self.cola = None;
        }
        Some(self.nodos[c].valor)
    }

    pub fn insertar_tras(&mut self, v: i64, x: i64) -> bool {
        let mut actual = self.cabeza;
        while let Some(i) = actual {
            if self.nodos[i].valor == v {
                let n = self.nuevo(x, None);
                self.nodos[i].siguiente = Some(n);
                if self.cola == Some(i) {
                    self.cola = Some(n);
                }
                return true;
            }
            actual = self.nodos[i].siguiente;
        }
        false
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
