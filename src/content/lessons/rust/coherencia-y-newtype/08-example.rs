use std::fmt;

struct Lista(Vec<String>);   // newtype: el envoltorio es local, ya es tuyo

impl fmt::Display for Lista {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "[{}]", self.0.join(", "))
    }
}

fn main() {
    let l = Lista(vec![String::from("a"), String::from("b")]);
    println!("{l}");   // [a, b]
}
