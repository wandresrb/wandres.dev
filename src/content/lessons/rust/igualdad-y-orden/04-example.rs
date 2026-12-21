#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct Prioridad(u8);

fn main() {
    let mut v = vec![Prioridad(3), Prioridad(1), Prioridad(2)];
    v.sort();   // sort() EXIGE Ord: necesita un orden total
}
