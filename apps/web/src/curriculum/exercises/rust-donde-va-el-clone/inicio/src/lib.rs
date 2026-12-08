fn exclamar(mut texto: String) -> String {
    texto.push('!');
    texto
}

pub fn antes_y_despues(texto: String) -> String {
    let despues = exclamar(texto);
    format!("{texto} / {despues}")
}

pub fn exclamar_si_es_corto(texto: String) -> String {
    let exclamado = exclamar(texto);
    if texto.len() <= 5 { exclamado } else { texto }
}

pub fn doble_exclamacion(texto: String) -> String {
    exclamar(texto);
    exclamar(texto)
}
