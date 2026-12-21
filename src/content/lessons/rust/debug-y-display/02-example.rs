#[derive(Debug)]
struct Usuario {
    nombre: String,
    edad: u8,
    activo: bool,
}

fn main() {
    let u = Usuario { nombre: String::from("Ada"), edad: 36, activo: true };
    println!("{u:?}");   // Usuario { nombre: "Ada", edad: 36, activo: true }
    println!("{u:#?}");  // el mismo volcado, desplegado en varias lineas
}
