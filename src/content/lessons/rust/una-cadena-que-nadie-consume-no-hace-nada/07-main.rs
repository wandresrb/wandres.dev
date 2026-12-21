fn main() {
    let palabras = vec![String::from("sol"), String::from("cielo")];
    palabras.iter().map(|p| {
        println!("map recibe {p}");
        p.to_uppercase()
    });
    println!("fin");
}
