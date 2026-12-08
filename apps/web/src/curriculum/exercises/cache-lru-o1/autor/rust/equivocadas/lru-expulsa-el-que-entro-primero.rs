// concepto: cache-lru
// error: lru-expulsa-el-que-entro-primero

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
        let (a, s) = (self.nodos[n].anterior, self.nodos[n].siguiente);
        match a {
            Some(a) => self.nodos[a].siguiente = s,
            None => self.cabeza = s,
        }
        match s {
            Some(s) => self.nodos[s].anterior = a,
            None => self.cola = a,
        }
    }

    fn a_la_cabeza(&mut self, n: usize) {
        self.nodos[n].anterior = None;
        self.nodos[n].siguiente = self.cabeza;
        match self.cabeza {
            Some(c) => self.nodos[c].anterior = Some(n),
            None => self.cola = Some(n),
        }
        self.cabeza = Some(n);
    }

    pub fn leer(&mut self, k: i64) -> Option<i64> {
        let n = *self.tabla.get(&k)?;
        Some(self.nodos[n].valor)
    }

    pub fn poner(&mut self, k: i64, v: i64) {
        if let Some(&n) = self.tabla.get(&k) {
            self.nodos[n].valor = v;
            self.soltar(n);
            self.a_la_cabeza(n);
            return;
        }
        if self.tabla.len() == self.capacidad {
            let vieja = self.cola.expect("llena");
            self.soltar(vieja);
            self.tabla.remove(&self.nodos[vieja].clave);
            self.expulsadas += 1;
        }
        self.nodos.push(Nodo { clave: k, valor: v, anterior: None, siguiente: None });
        let n = self.nodos.len() - 1;
        self.tabla.insert(k, n);
        self.a_la_cabeza(n);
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
