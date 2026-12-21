fn main() {
    let s = String::from("hola mundo");
    let palabra = &s[0..4];
    let resto = &s[5..10];
    println!("{palabra}|{resto}");
}
