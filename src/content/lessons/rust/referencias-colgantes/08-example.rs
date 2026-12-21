fn no_colgante() -> String {
    let local = String::from("local");
    local   // se mueve la PROPIEDAD al llamador; nada queda apuntando a nada muerto
}
