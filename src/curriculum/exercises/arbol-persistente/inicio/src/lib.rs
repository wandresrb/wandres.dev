//! Un árbol de búsqueda persistente.

use std::rc::Rc;

type Enlace = Option<Rc<Nodo>>;

struct Nodo {
    clave: i64,
    izq: Enlace,
    der: Enlace,
}

pub struct Versiones {
    raices: Vec<Enlace>,
    creados: u64,
}

impl Default for Versiones {
    fn default() -> Self {
        Self { raices: vec![None], creados: 0 }
    }
}

fn esta(n: &Enlace, k: i64) -> bool {
    match n {
        None => false,
        Some(a) if k == a.clave => true,
        Some(a) if k < a.clave => esta(&a.izq, k),
        Some(a) => esta(&a.der, k),
    }
}

fn orden(n: &Enlace, out: &mut Vec<i64>) {
    if let Some(a) = n {
        orden(&a.izq, out);
        out.push(a.clave);
        orden(&a.der, out);
    }
}

impl Versiones {
    fn copiar(&mut self, n: &Enlace, k: i64) -> Enlace {
        // Escribe aquí: copia el camino y comparte lo demás
        todo!("escribe esta función")
    }

    pub fn insertar(&mut self, k: i64) -> usize {
        // Escribe aquí: una versión nueva desde la última
        todo!("escribe esta función")
    }

    pub fn contiene(&self, v: usize, k: i64) -> bool {
        esta(&self.raices[v], k)
    }

    pub fn orden(&self, v: usize) -> Vec<i64> {
        let mut out = Vec::new();
        orden(&self.raices[v], &mut out);
        out
    }

    pub fn creados(&self) -> u64 {
        self.creados
    }
}
