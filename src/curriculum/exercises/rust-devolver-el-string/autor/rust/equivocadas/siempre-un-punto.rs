// concepto: rust-mover
fn agregar_punto(mut frase: String) -> String {
    frase.push('.');
    frase
}

pub fn cerrar(frase: String) -> String {
    agregar_punto(frase)
}
