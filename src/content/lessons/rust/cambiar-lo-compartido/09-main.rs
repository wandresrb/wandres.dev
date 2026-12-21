use std::cell::RefCell;
use std::rc::Rc;

fn sumar_en(destino: &RefCell<i64>, origen: &RefCell<i64>) {
    *destino.borrow_mut() += *origen.borrow();
}

fn main() {
    let a = Rc::new(RefCell::new(3));
    let b = Rc::new(RefCell::new(4));
    sumar_en(&a, &b);
    println!("a vale {}", a.borrow());
    let otra = Rc::clone(&a);
    sumar_en(&a, &otra);
    println!("a vale {}", a.borrow());
}
