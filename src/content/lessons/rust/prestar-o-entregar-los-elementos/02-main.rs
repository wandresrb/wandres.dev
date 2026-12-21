fn main() {
    let palabras = vec![String::from("sol"), String::from("cielo")];
    for p in palabras {
        println!("{p}");
    }
    println!("{}", palabras.len());
}
