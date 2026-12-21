#[derive(Clone)]
struct Usuario { nombre: String, edad: u32 }

fn main() {
    let a = Usuario { nombre: String::from("Ada"), edad: 36 };
    let b = a.clone();   // copia profunda explícita; `a` sigue viva
    println!("{} y {}", a.nombre, b.nombre);
}
