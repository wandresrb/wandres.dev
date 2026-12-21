fn main() {
    let mut v = vec![1, 2, 3, 4, 5];
    let ventana = &v[1..3];   // slice: préstamo compartido de una porción
    // v.push(6);             // ERROR E0502: `push` necesita `&mut v`, pero `ventana` vive
    println!("{ventana:?}");  // [2, 3]
}
