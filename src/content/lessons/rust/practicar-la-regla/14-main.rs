fn main() {
    let mut s = String::from("hola");
    let r = &mut s;
    println!("{s}");
    r.push_str("!");
}
