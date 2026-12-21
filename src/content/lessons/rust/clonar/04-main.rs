fn main() {
    let s = String::from("sol");
    let t = s.clone();
    println!("{}", s.as_ptr() == t.as_ptr());
}
