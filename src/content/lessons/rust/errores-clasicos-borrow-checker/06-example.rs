fn registrar(nombre: String) {
    println!("registrado: {nombre}");
}

fn main() {
    let usuario = String::from("Ada");
    registrar(usuario);      // el valor se MUEVE a la función
    println!("{usuario}");   // ERROR E0382: borrow of moved value: `usuario`
}
