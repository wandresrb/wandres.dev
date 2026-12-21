fn main() {
    let numeros = vec![10, 20, 30, 40, 50];
    let ventana: &[i32] = &numeros[1..4]; // vista a [20, 30, 40], sin copiar

    println!("{ventana:?}");              // [20, 30, 40]
    println!("mide {} elementos", ventana.len());
} // `numeros` sigue siendo el único dueño; `ventana` solo miraba
