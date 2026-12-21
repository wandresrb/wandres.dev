fn longitud_mal(s: String) -> usize { s.len() }  // MUEVE: el llamador pierde su String

fn longitud_bien(s: &str) -> usize { s.len() }    // PRESTA: el llamador conserva el suyo

fn main() {
    let nombre = String::from("Ada");
    let n = longitud_bien(&nombre);
    println!("{nombre} mide {n}");   // `nombre` sigue vivo: solo lo prestamos
    // con longitud_mal, esta línea no compilaría: `nombre` habría sido movido
}
