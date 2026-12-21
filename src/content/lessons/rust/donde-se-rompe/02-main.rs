fn main() {
    let s = String::from("ñandú");
    println!("{} bytes", s.len());
    let primera = &s[0..1];
    println!("{primera}");
}
