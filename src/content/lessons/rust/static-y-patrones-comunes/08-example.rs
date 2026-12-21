fn mal() -> &'static str {
    let local = String::from("efímero");
    // &local   // ERROR E0515: cannot return reference to local variable
    "literal"   // esto sí: un literal es de verdad 'static
}

fn bien() -> String {
    String::from("devuelvo el dueño, no una referencia")   // sin lifetimes, sin drama
}
