fn saludar(nombre: impl Into<String>) {
    let nombre: String = nombre.into();   // acepta &str, String, Cow, ...
    println!("Hola, {nombre}");
}

fn main() {
    saludar("Ada");                 // un &str se convierte a String
    saludar(String::from("Turing")); // un String pasa por la identidad
}
