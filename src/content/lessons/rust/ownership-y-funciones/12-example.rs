fn agranda(s: &mut String) {
    s.push_str(" y más");   // modifica en el sitio, sin poseer
}

fn main() {
    let mut s = String::from("texto");
    agranda(&mut s);        // préstamo mutable temporal
    println!("{s}");        // seguimos siendo dueños: "texto y más"
}
