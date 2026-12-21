fn main() {
    let mut s = String::from("hola");
    let a = &mut s;
    let b = &mut s;
    a.push_str("!");
    b.push_str("?");
    println!("{s}");
}
