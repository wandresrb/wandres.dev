static SALUDO: &str = "Hola, mundo";   // una sola instancia en memoria

fn main() {
    println!("{SALUDO}");
    println!("{:p}", SALUDO.as_ptr());  // tiene dirección: es referenciable
}
