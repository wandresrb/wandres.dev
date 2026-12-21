fn primer_negativo(numeros: &[i32]) -> Option<usize> {
    for i in 0..numeros.len() {
        if numeros[i] < 0 {
            return Some(i);
        }
    }
    None
}

fn main() {
    let medidas = [3, 8, -2, 5];
    match primer_negativo(&medidas) {
        Some(i) => println!("el primer negativo está en la posición {i}"),
        None => println!("no hay negativos"),
    }
}
