fn primera_palabra(texto: &str) -> &str {
    for (i, letra) in texto.char_indices() {
        if letra == ' ' {
            return &texto[..i];
        }
    }
    texto
}

fn main() {
    let s = String::from("año nuevo");
    println!("{}", primera_palabra(&s));
    println!("{}", primera_palabra("buenos días"));
    println!("{}", primera_palabra(&s[5..]));
}
