fn longitud(s: &String) -> usize { // toma prestado, no posee
    s.len()
}

fn main() {
    let s = String::from("hola");
    let n = longitud(&s);      // le PRESTAMOS s, no se la damos
    println!("{s} mide {n}");  // seguimos siendo dueños: s sigue viva
}
