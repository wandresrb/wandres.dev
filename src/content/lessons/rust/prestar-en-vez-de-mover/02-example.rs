fn longitud_bytes(texto: String) -> usize {
    texto.len()
}

fn main() {
    let informe = String::from("listo");
    let longitud = longitud_bytes(informe);
    // println!("{informe}: {longitud} bytes"); // Error E0382 al descomentar.
    println!("{longitud} bytes");
}
