fn largo(s: String) -> (String, usize) {
    let n = s.len();
    (s, n)
}

fn main() {
    let texto = String::from("biblioteca");
    let (texto, n) = largo(texto);
    println!("{texto} ocupa {n} bytes");
}
