use std::mem;

fn main() {
    let mut a = String::from("izquierda");
    let mut b = String::from("derecha");
    mem::swap(&mut a, &mut b);          // intercambia sin clonar ni mover los bindings
    assert_eq!(a, "derecha");

    let mut activo = String::from("v1");
    let anterior = mem::replace(&mut activo, String::from("v2")); // deja "v2", devuelve "v1"
    assert_eq!(anterior, "v1");
    assert_eq!(activo, "v2");
}
