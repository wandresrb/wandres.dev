use std::rc::Rc;
use std::cell::RefCell;

struct Nodo {
    valor: i32,
    enlace: RefCell<Option<Rc<Nodo>>>,
}

fn main() {
    let a = Rc::new(Nodo { valor: 1, enlace: RefCell::new(None) });
    let b = Rc::new(Nodo { valor: 2, enlace: RefCell::new(None) });

    *a.enlace.borrow_mut() = Some(Rc::clone(&b));  // a -> b
    *b.enlace.borrow_mut() = Some(Rc::clone(&a));  // b -> a, el ciclo

    println!("cuenta de a = {}", Rc::strong_count(&a)); // 2
    println!("cuenta de b = {}", Rc::strong_count(&b)); // 2
} // a y b salen de scope: cada cuenta baja de 2 a 1, nunca a 0. Fuga.
