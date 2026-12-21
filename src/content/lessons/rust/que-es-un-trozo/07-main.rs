fn main() {
    let s = String::from("hola mundo");
    println!("{}|{}|{}", &s[..4], &s[5..], &s[..]);
}
