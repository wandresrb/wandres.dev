fn largo(s: &String) -> usize {
    s.len()
}

fn main() {
    let texto = String::from("biblioteca");
    let n = largo(&texto);
    println!("{texto} ocupa {n} bytes");
}
