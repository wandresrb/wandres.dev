use std::mem;

fn main() {
    let s = String::from("se filtra a propósito");
    mem::forget(s);   // el destructor NO corre: el buffer queda sin liberar
} // no imprime nada de drop; es un leak, pero un leak seguro
