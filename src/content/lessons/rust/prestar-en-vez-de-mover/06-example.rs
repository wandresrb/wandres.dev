fn longitud_bytes(texto: &str) -> usize {
    texto.len()
}

fn main() {
    let propio = String::from("ñ");
    let desde_dueno = longitud_bytes(&propio);
    let desde_literal = longitud_bytes("ñ");
    println!("{propio}: {desde_dueno} y {desde_literal} bytes");
}
