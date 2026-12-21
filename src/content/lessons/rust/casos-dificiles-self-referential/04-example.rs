fn mal() -> &String {
    let local = String::from("efimero");
    // &local     // ERROR E0515: el local muere al terminar la funcion
    unreachable!()
}

fn bien() -> String {
    String::from("devuelvo el dueno, sin referencia que pueda colgar")
}
