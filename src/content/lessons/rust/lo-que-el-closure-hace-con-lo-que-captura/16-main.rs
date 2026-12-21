fn contar_si<F: Fn(&str) -> bool>(palabras: &[&str], condicion: F) -> usize {
    let mut n = 0;
    for p in palabras {
        if condicion(p) {
            n += 1;
        }
    }
    n
}

fn main() {
    let palabras = ["sol", "cielo", "mar", "montaña"];
    let minimo = 4;
    println!("{}", contar_si(&palabras, |p| p.len() >= minimo));
    let mut miradas = 0;
    println!(
        "{}",
        contar_si(&palabras, |p| {
            miradas += 1;
            p.len() >= minimo
        })
    );
}
