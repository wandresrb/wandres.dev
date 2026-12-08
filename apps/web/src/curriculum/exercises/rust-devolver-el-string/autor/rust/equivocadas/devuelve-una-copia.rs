// concepto: rust-mover
fn agregar_punto(frase: String) -> String {
    let mut copia = frase.clone();
    if !copia.ends_with('.') {
        copia.push('.');
    }
    copia
}

pub fn cerrar(frase: String) -> String {
    agregar_punto(frase)
}
