fn main() {
    let medidas = [3, 8, 2, 5];
    if let Some(i) = primer_negativo(&medidas) {
        println!("hay que revisar la medida {i}");
    }
    let i = primer_negativo(&medidas).unwrap();
    println!("{i}");
}
