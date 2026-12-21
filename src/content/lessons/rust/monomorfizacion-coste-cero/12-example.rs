use std::fmt::Display;

// Estático: monomorfizado, una copia por tipo, sin indirección
fn estatico<T: Display>(x: T) {
    println!("{x}");
}

// Dinámico: una sola copia, resuelto por vtable en ejecución
fn dinamico(x: &dyn Display) {
    println!("{x}");
}
