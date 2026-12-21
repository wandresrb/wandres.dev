// concepto: rust-slices
const DOBLES: [&str; 5] = ["==", "!=", "<=", ">=", "->"];

fn es_de_palabra(letra: char) -> bool {
    letra.is_alphanumeric() || letra == '_'
}

pub fn siguiente_token(texto: &str) -> (&str, &str) {
    let mut inicio = texto.len();
    for (i, letra) in texto.char_indices() {
        if !letra.is_whitespace() {
            inicio = i;
            break;
        }
    }
    let resto = &texto[inicio..];
    if resto.is_empty() {
        return (resto, resto);
    }
    for doble in DOBLES {
        if resto.starts_with(doble) {
            return (&resto[..2], &resto[2..]);
        }
    }
    let mut fin = resto.len();
    for (i, letra) in resto.char_indices() {
        if i == 0 && !es_de_palabra(letra) {
            fin = letra.len_utf8();
            break;
        }
        if i > 0 && !es_de_palabra(letra) {
            fin = i;
            break;
        }
    }
    (&resto[..fin], resto[fin..].trim_start())
}

pub fn tokens(texto: &str) -> Vec<&str> {
    let mut lista = Vec::new();
    let mut pendiente = texto;
    loop {
        let (token, resto) = siguiente_token(pendiente);
        if token.is_empty() {
            return lista;
        }
        lista.push(token);
        pendiente = resto;
    }
}
