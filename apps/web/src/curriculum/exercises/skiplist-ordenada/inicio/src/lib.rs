//! Una skiplist con la altura dada desde fuera.

const NIVELES: usize = 16;

struct Nodo {
    clave: i64,
    siguiente: Vec<Option<usize>>,
}

pub struct Skiplist {
    nodos: Vec<Nodo>,
    pasos: u64,
}

impl Default for Skiplist {
    fn default() -> Self {
        let cabecera = Nodo { clave: i64::MIN, siguiente: vec![None; NIVELES] };
        Self { nodos: vec![cabecera], pasos: 0 }
    }
}

impl Skiplist {
    pub fn contiene(&mut self, k: i64) -> bool {
        // Escribe aquí: desde arriba: avanza sin pasarte y baja
        todo!("escribe esta función")
    }

    pub fn insertar(&mut self, k: i64, altura: usize) -> bool {
        // Escribe aquí: guarda el último de cada nivel y enlaza en a + 1 niveles
        todo!("escribe esta función")
    }

    pub fn pasos(&self) -> u64 {
        self.pasos
    }

    pub fn orden(&self) -> Vec<i64> {
        let mut out = Vec::new();
        let mut a = self.nodos[0].siguiente[0];
        while let Some(n) = a {
            out.push(self.nodos[n].clave);
            a = self.nodos[n].siguiente[0];
        }
        out
    }
}
