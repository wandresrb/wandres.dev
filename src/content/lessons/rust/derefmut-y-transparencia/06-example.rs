use std::rc::Rc;

fn main() {
    let compartido = Rc::new(5);
    let _otro = Rc::clone(&compartido);   // dos duenos: hay aliasing
    println!("{}", *compartido);          // leer a traves: OK, via Deref
    // *compartido = 6;                    // ERROR: Rc no implementa DerefMut
}
