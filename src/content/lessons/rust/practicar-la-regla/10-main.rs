fn main() {
    let mut s = String::from("hola");
    let a = &mut s;
    a.push_str("!");
    let b = &mut s;
    b.push_str("?");
    println!("{s}");
}
