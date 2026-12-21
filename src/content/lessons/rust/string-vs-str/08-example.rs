fn saludar(nombre: &str) {    // pide la vista más general que existe
    println!("Hola, {nombre}");
}

fn main() {
    let poseido = String::from("Ada");
    saludar(&poseido);        // &String -> &str por coerción de deref
    saludar("Turing");        // &'static str encaja directo, sin reservar nada
}
