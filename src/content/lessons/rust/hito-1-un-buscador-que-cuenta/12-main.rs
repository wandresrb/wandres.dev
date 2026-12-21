use std::env;
use std::io;

fn main() {
    let args: Vec<String> = env::args().collect();
    let palabra = &args[1];
    let texto = io::read_to_string(io::stdin()).unwrap();

    println!("veces: {}", veces(&texto, palabra));
    println!("líneas: {}", lineas_con(&texto, palabra));
    println!("primera: {}", primera_linea(&texto, palabra));
}
