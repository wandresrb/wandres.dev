use std::fmt::Display;

fn imprime<T: Display>(x: T) {
    println!("{x}");
}

fn main() {
    imprime(5_i32);
    imprime("hola");
}
