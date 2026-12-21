fn registrar(nombre: &str) {           // solo mira: pide una referencia
    println!("registrado: {nombre}");
}

fn main() {
    let usuario = String::from("Ada");
    registrar(&usuario);   // se presta, no se mueve
    println!("{usuario}"); // OK: `usuario` sigue siendo suyo
}
