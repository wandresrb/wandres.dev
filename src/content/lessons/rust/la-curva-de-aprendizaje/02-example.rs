// Fase 1: que funcione. Clonar es correcto, solo cuesta una copia.
fn main() {
    let nombre = String::from("Ada");
    saludar(nombre.clone());          // clona para no pelear con el move
    println!("aun tengo {nombre}");
}
fn saludar(n: String) { println!("hola, {n}"); }
