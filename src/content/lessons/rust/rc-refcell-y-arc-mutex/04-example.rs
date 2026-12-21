use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Nodo {
    valor: i32,
    padre: RefCell<Weak<Nodo>>,        // hacia arriba: no posee
    hijos: RefCell<Vec<Rc<Nodo>>>,     // hacia abajo: posee
}

fn main() {
    let raiz = Rc::new(Nodo {
        valor: 1,
        padre: RefCell::new(Weak::new()),
        hijos: RefCell::new(vec![]),
    });

    let hoja = Rc::new(Nodo {
        valor: 2,
        padre: RefCell::new(Weak::new()),
        hijos: RefCell::new(vec![]),
    });

    *hoja.padre.borrow_mut() = Rc::downgrade(&raiz);   // enlace debil al padre
    raiz.hijos.borrow_mut().push(Rc::clone(&hoja));    // enlace fuerte al hijo

    let padre = hoja.padre.borrow().upgrade();          // Weak -> Option<Rc>
    assert_eq!(padre.unwrap().valor, 1);
}
