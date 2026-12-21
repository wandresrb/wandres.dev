fn main() {
    let mensaje = String::from("temporal");
    println!("{mensaje}");
    drop(mensaje);
    // println!("{mensaje}"); // Error E0382: la llamada consumió el valor.
}
