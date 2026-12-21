fn longitud_bytes(texto: &str) -> usize {
    texto.len()
}

fn main() {
    let informe = String::from("listo");
    let longitud = longitud_bytes(&informe);
    println!("{informe}: {longitud} bytes");
}
