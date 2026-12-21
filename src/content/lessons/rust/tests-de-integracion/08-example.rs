// src/main.rs  (una cascara minima)
fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match miapp::ejecutar(&args) {
        Ok(salida) => println!("{salida}"),
        Err(e) => { eprintln!("error: {e}"); std::process::exit(1); }
    }
}
