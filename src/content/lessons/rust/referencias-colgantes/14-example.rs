fn primera_mitad(v: &[i32]) -> &[i32] {
    &v[..v.len() / 2]   // slice que vive exactamente lo que viva la entrada `v`
}

fn main() {
    let numeros = vec![1, 2, 3, 4];
    let mitad = primera_mitad(&numeros); // `numeros` vive mientras usemos `mitad`
    assert_eq!(mitad, &[1, 2]);
    println!("{mitad:?}");               // [1, 2]
}
