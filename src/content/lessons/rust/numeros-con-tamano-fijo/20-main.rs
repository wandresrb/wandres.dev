fn total(lectura: u8) -> u16 {
    (lectura + 100).into()
}

fn main() {
    println!("{}", total(200));
}
