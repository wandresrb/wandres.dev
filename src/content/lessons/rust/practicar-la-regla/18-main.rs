fn largo(s: &String) -> usize {
    s.len()
}

fn main() {
    let mut s = String::from("hola");
    let n = largo(&s);
    s.push_str(" mundo");
    println!("{n}");
}
