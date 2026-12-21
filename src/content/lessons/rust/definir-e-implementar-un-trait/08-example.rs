fn main() {
    let a = Articulo { titulo: String::from("Rust 2024"), cuerpo: String::from("...") };
    let t = Tweet { autor: String::from("ada"), texto: String::from("hola mundo") };
    println!("{}", a.resumen());   // Rust 2024 (3 caracteres)
    println!("{}", t.resumen());   // @ada: hola mundo
}
