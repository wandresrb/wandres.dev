fn hola(nombre: &str) {
    println!("Hola, {nombre}");
}

fn main() {
    let m = MiCaja::new(String::from("Ada"));
    hola(&m);   // &MiCaja<String> -> &String -> &str, dos coerciones seguidas
}
