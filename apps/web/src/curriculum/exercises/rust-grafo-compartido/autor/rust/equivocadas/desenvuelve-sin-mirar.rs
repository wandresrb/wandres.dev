// concepto: rust-weak
use std::cell::RefCell;
use std::rc::{Rc, Weak};

pub struct Nodo {
    nombre: String,
    vecinos: RefCell<Vec<Weak<Nodo>>>,
}

impl Nodo {
    pub fn nombre(&self) -> &str {
        &self.nombre
    }

    pub fn vecinos(&self) -> Vec<String> {
        self.vecinos
            .borrow()
            .iter()
            .map(|w| w.upgrade().unwrap())
            .map(|n| n.nombre.clone())
            .collect()
    }
}

pub struct Grafo {
    nodos: Vec<Rc<Nodo>>,
}

impl Grafo {
    pub fn desde_texto(texto: &str) -> Grafo {
        let mut grafo = Grafo { nodos: Vec::new() };
        for linea in texto.lines() {
            let Some((de, destinos)) = linea.split_once("->") else {
                continue;
            };
            let de = de.trim();
            grafo.agregar(de);
            for a in destinos.split(',').map(str::trim).filter(|a| !a.is_empty()) {
                grafo.agregar(a);
                grafo.conectar(de, a);
            }
        }
        grafo
    }

    pub fn agregar(&mut self, nombre: &str) {
        if self.nodo(nombre).is_none() {
            self.nodos.push(Rc::new(Nodo {
                nombre: nombre.to_string(),
                vecinos: RefCell::new(Vec::new()),
            }));
        }
    }

    pub fn nodo(&self, nombre: &str) -> Option<Rc<Nodo>> {
        self.nodos.iter().find(|n| n.nombre == nombre).cloned()
    }

    pub fn conectar(&self, de: &str, a: &str) {
        let (Some(de), Some(a)) = (self.nodo(de), self.nodo(a)) else {
            return;
        };
        let ya_esta = de
            .vecinos
            .borrow()
            .iter()
            .any(|w| w.upgrade().is_some_and(|v| Rc::ptr_eq(&v, &a)));
        if !ya_esta {
            de.vecinos.borrow_mut().push(Rc::downgrade(&a));
        }
    }

    pub fn quitar(&mut self, nombre: &str) {
        self.nodos.retain(|n| n.nombre != nombre);
    }

    pub fn alcanzables(&self, desde: &str) -> Vec<String> {
        let Some(inicio) = self.nodo(desde) else {
            return Vec::new();
        };
        let mut vistos: Vec<Rc<Nodo>> = Vec::new();
        let mut pendientes = vec![inicio];
        while let Some(n) = pendientes.pop() {
            for v in n.vecinos.borrow().iter().map(|w| w.upgrade().unwrap()) {
                if !vistos.iter().any(|x| Rc::ptr_eq(x, &v)) {
                    vistos.push(Rc::clone(&v));
                    pendientes.push(v);
                }
            }
        }
        let mut nombres: Vec<String> = vistos
            .iter()
            .map(|n| n.nombre.clone())
            .filter(|n| n != desde)
            .collect();
        nombres.sort();
        nombres
    }
}
