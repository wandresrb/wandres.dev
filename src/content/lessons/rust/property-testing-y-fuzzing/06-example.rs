#[quickcheck]
fn invertir_dos_veces_es_identidad(xs: Vec<u8>) -> bool {
    let mut doble = xs.clone();
    doble.reverse();
    doble.reverse();
    doble == xs
}
