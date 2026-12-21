enum Lista {
    Cons(i32, Box<Lista>),
    Nil,
}
use Lista::{Cons, Nil};

fn main() {
    let lista = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
    if let Cons(cabeza, _) = &lista {
        println!("cabeza = {cabeza}");   // cada Cons mide i32 mas un puntero
    }
}
