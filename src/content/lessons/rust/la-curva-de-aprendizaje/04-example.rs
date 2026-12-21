// Fase 2: idiomatico. Prestar en vez de consumir; cero copias.
fn main() {
    let nombre = String::from("Ada");
    saludar(&nombre);                 // solo un prestamo inmutable
    println!("aun tengo {nombre}");
}
fn saludar(n: &str) { println!("hola, {n}"); }
