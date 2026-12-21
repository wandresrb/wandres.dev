fn main() {
    let mut numeros = Vec::new();
    for n in 1..=5 {
        numeros.push(n);
        println!(
            "len {} · capacidad {} · bloque en {:p}",
            numeros.len(),
            numeros.capacity(),
            numeros.as_ptr()
        );
    }
}
