fn firmar(carta: &String) {
    carta.push_str("\n— Ada");
}

fn main() {
    let carta = String::from("Nos vemos el lunes.");
    firmar(&carta);
    println!("{carta}");
}
