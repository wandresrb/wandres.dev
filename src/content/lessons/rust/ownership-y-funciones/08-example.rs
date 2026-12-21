fn longitud(s: String) -> (String, usize) {
    let n = s.len();
    (s, n)          // hay que devolver `s` o el llamador la pierde
}

fn main() {
    let s = String::from("hola");
    let (s, n) = longitud(s); // recuperamos `s` junto al resultado
    println!("{s} mide {n}");
}
