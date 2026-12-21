fn saludo_mal() -> &str {            // ERROR E0106: missing lifetime specifier
    let s = String::from("hola");
    &s                               // apuntaría a memoria liberada al volver
}

fn saludo_bien() -> String {         // devuelve el DUEÑO: nada puede colgar
    String::from("hola")
}
