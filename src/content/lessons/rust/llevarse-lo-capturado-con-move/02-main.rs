fn al_menos(minimo: usize) -> impl Fn(&str) -> bool {
    |p| p.len() >= minimo
}

fn main() {
    let larga = al_menos(5);
    println!("{} {}", larga("cielo"), larga("sol"));
}
