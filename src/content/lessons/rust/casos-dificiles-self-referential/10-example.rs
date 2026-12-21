use std::rc::{Rc, Weak};
use std::cell::RefCell;

struct Nodo {
    valor: i32,
    padre: RefCell<Weak<Nodo>>,       // Weak: no suma al conteo fuerte, rompe el ciclo
    hijos: RefCell<Vec<Rc<Nodo>>>,    // Rc: el padre si posee a sus hijos
}
// El padre mantiene vivos a los hijos (Rc); el hijo solo observa al padre (Weak).
// Sin el Weak, padre e hijo se sostendrian mutuamente y jamas se liberarian: fuga.
