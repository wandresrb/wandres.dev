trait Registro {
    fn escribir(&self, msg: &str);   // despachable: va a la vtable

    fn por_defecto() -> Self         // problematico: devuelve Self y no tiene self...
    where
        Self: Sized;                 // ...pero excluido del objeto, asi que no estorba
}

struct Consola;
impl Registro for Consola {
    fn escribir(&self, msg: &str) { println!("{msg}"); }
    fn por_defecto() -> Self { Consola }
}

fn main() {
    let r: Box<dyn Registro> = Box::new(Consola); // OK: Registro es dyn compatible
    r.escribir("hola");                           // OK: escribir esta en la vtable
    // r.por_defecto();                           // ERROR: excluido del trait object
    let _c = Consola::por_defecto();              // OK sobre el tipo concreto
}
