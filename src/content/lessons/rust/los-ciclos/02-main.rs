use std::cell::RefCell;
use std::rc::Rc;

struct Carpeta {
    nombre: String,
    padre: Option<Rc<Carpeta>>,
    hijas: RefCell<Vec<Rc<Carpeta>>>,
}

impl Drop for Carpeta {
    fn drop(&mut self) {
        println!("libero {}", self.nombre);
    }
}

fn ruta(c: &Carpeta) -> String {
    match &c.padre {
        Some(p) => format!("{}/{}", ruta(p), c.nombre),
        None => c.nombre.clone(),
    }
}
