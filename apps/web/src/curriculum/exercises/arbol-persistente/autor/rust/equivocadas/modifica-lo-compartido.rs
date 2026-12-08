// concepto: estructura-persistente
// error: modifica-lo-compartido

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
        self.creados += 1;
        let nuevo = match n {
            None => Nodo { clave: k, izq: None, der: None },
            Some(a) if k < a.clave => Nodo { clave: a.clave, izq: self.copiar(&a.izq, k), der: a.der.clone() },
            Some(a) => Nodo { clave: a.clave, izq: a.izq.clone(), der: self.copiar(&a.der, k) },
        };
        Some(Rc::new(nuevo))
    }

    pub fn insertar(&mut self, k: i64) -> usize {
        let ultima: Enlace = self.raices.last().cloned().flatten();
        if self.raices.len() > 1 {
            self.raices[1] = ultima.clone();
        }
        let nueva = if esta(&ultima, k) { ultima } else { self.copiar(&ultima, k) };
        self.raices.push(nueva);
        self.raices.len() - 1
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
