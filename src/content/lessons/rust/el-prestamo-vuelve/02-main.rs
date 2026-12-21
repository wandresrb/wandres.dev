fn primera_palabra(texto: &str) -> &str {
    for (i, letra) in texto.char_indices() {
        if letra == ' ' {
            return &texto[..i];
        }
    }
    texto
}

fn main() {
    let mut s = String::from("hola mundo");
    let p = primera_palabra(&s);
    s.clear();
    println!("{p}");
}
