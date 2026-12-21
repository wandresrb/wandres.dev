use std::num::ParseIntError;

fn duplicar(texto: &str) -> Result<i32, ParseIntError> {
    let n: i32 = texto.parse()?;   // si falla, `?` devuelve el Err y sale de la función
    Ok(n * 2)
}

fn main() {
    match duplicar("21") {
        Ok(v) => println!("resultado: {v}"),  // resultado: 42
        Err(e) => println!("entrada inválida: {e}"),
    }

    let puerto: u16 = "no-es-numero".parse().unwrap_or(8080); // valor por defecto ante el fallo
    println!("puerto: {puerto}");                             // 8080
}
