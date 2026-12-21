fn main() {
    let s = String::from("dato");
    consume(s);          // s se MUEVE a la función
    // println!("{s}");  // ERROR E0382: s ya no es válido aquí
}

fn consume(texto: String) {
    println!("{texto}");
} // `texto` sale de scope: el buffer se libera aquí
