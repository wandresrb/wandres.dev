#![feature(specialization)] // aun inestable en 2026

trait Saludo { fn saludo(&self) -> String; }

impl<T> Saludo for T {
    default fn saludo(&self) -> String { String::from("hola, tipo generico") }
}

impl Saludo for i32 {
    fn saludo(&self) -> String { String::from("hola, soy un entero") }
}
