fn main() {
    let mut palabras = Vec::new();
    palabras.push(String::from("sol"));
    palabras.push(String::from("mar"));
    palabras.push(String::from("sol"));
    println!("{} palabras", palabras.len());
    println!("la primera es {}", palabras[0]);
    println!("{palabras:?}");
}
