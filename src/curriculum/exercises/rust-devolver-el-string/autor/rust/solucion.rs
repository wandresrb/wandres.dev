fn agregar_punto(mut frase: String) -> String {
    if !frase.ends_with('.') {
        frase.push('.');
    }
    frase
}

pub fn cerrar(frase: String) -> String {
    agregar_punto(frase)
}
