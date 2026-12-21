fn colgante() -> &String {   // ERROR E0106: missing lifetime specifier
    let local = String::from("local");
    &local                   // apuntaría a memoria liberada al volver
}
