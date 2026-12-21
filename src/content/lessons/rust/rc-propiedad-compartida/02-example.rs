use std::rc::Rc;

enum Lista {
    Cons(i32, Rc<Lista>),
    Nil,
}
use Lista::{Cons, Nil};

fn main() {
    let compartida = Rc::new(Cons(10, Rc::new(Nil)));
    let a = Cons(3, Rc::clone(&compartida));   // a apunta a la cola compartida
    let b = Cons(4, Rc::clone(&compartida));   // b tambien, sin copiarla
}
