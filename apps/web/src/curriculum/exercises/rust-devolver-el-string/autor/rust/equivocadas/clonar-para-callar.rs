// concepto: rust-mover
fn agregar_punto(mut frase: String) {
    if !frase.ends_with('.') {
        frase.push('.');
    }
}

pub fn cerrar(frase: String) -> String {
    agregar_punto(frase.clone());
    frase
}
