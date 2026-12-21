// concepto: rust-copy-y-clone
fn exclamar(mut texto: String) -> String {
    texto.push('!');
    texto
}

pub fn antes_y_despues(texto: String) -> String {
    let texto = exclamar(texto);
    let despues = texto.clone();
    format!("{texto} / {despues}")
}

pub fn exclamar_si_es_corto(texto: String) -> String {
    if texto.len() <= 5 { exclamar(texto) } else { texto }
}

pub fn doble_exclamacion(texto: String) -> String {
    let texto = exclamar(texto);
    exclamar(texto)
}
