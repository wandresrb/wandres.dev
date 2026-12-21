use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Carpeta {
    nombre: String,
    padre: Weak<Carpeta>,
    hijas: RefCell<Vec<Rc<Carpeta>>>,
}

fn ruta(c: &Carpeta) -> String {
    match c.padre.upgrade() {
        Some(p) => format!("{}/{}", ruta(&p), c.nombre),
        None => c.nombre.clone(),
    }
}
