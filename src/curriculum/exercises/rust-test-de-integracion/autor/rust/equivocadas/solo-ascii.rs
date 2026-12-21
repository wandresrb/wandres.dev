// concepto: rust-tests
pub fn suite(recortar: fn(&str, usize) -> String) {
    assert_eq!(recortar("hola", 10), "hola");
    assert_eq!(recortar("hola", 4), "hola");
    assert_eq!(recortar("hola mundo", 5), "hola…");
    assert_eq!(recortar("hola", 0), "");
}
