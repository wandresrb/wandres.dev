fn exclamar(mut texto: String) {
    texto.push('!');
}

fn main() {
    let saludo = String::from("hola");
    exclamar(saludo.clone());
    println!("{saludo}");
}
