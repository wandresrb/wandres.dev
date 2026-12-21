use std::rc::{Rc, Weak};
use std::cell::RefCell;

struct Nodo {
    valor: i32,
    padre: RefCell<Weak<Nodo>>,        // hacia arriba: debil, no cuenta
    hijos: RefCell<Vec<Rc<Nodo>>>,     // hacia abajo: fuerte, posee
}

fn main() {
    let hoja = Rc::new(Nodo {
        valor: 3,
        padre: RefCell::new(Weak::new()),
        hijos: RefCell::new(vec![]),
    });
    let rama = Rc::new(Nodo {
        valor: 5,
        padre: RefCell::new(Weak::new()),
        hijos: RefCell::new(vec![Rc::clone(&hoja)]),
    });
    *hoja.padre.borrow_mut() = Rc::downgrade(&rama);  // enlace debil hacia el padre

    // subir de la hoja al padre, reconociendo que podria no existir:
    if let Some(p) = hoja.padre.borrow().upgrade() {
        println!("el padre de la hoja vale {}", p.valor);   // 5
    }
}
