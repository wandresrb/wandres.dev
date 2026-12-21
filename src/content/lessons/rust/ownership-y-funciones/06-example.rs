fn produce() -> String {
    let s = String::from("nuevo"); // creado dentro de la función
    s                              // se mueve HACIA FUERA, al llamador
}

fn main() {
    let mio = produce(); // `mio` es ahora el dueño del String
    println!("{mio}");
}
