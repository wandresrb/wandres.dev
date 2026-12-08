use std::rc::Rc;

pub struct Nodo {
    nombre: String,
}

impl Nodo {
    pub fn nombre(&self) -> &str {
        &self.nombre
    }

    pub fn vecinos(&self) -> Vec<String> {
        todo!()
    }
}

pub struct Grafo {
    nodos: Vec<Rc<Nodo>>,
}

impl Grafo {
    pub fn desde_texto(texto: &str) -> Grafo {
        let _ = texto;
        todo!()
    }

    pub fn agregar(&mut self, nombre: &str) {
        if self.nodo(nombre).is_none() {
            self.nodos.push(Rc::new(Nodo {
                nombre: nombre.to_string(),
            }));
        }
    }

    pub fn nodo(&self, nombre: &str) -> Option<Rc<Nodo>> {
        self.nodos.iter().find(|n| n.nombre == nombre).cloned()
    }

    pub fn conectar(&self, de: &str, a: &str) {
        let _ = (de, a);
        todo!()
    }

    pub fn quitar(&mut self, nombre: &str) {
        let _ = nombre;
        todo!()
    }

    pub fn alcanzables(&self, desde: &str) -> Vec<String> {
        let _ = desde;
        todo!()
    }
}
