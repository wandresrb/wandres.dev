fn mas_largo(x: &'static str, y: &'static str) -> &'static str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("abeto");
    let b = String::from("pino");
    println!("{}", mas_largo(&a, &b));
}
