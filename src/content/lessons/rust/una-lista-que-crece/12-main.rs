fn main() {
    let mut palabras = vec![String::from("sol"), String::from("mar")];
    let primera = &palabras[0];
    palabras.push(String::from("luz"));
    println!("{primera}");
}
