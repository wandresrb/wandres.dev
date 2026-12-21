fn firmar(carta: &mut String) {
    carta.push_str("\n— Ada");
}

fn main() {
    let mut carta = String::from("Nos vemos el lunes.");
    firmar(&mut carta);
    println!("{carta}");
}
