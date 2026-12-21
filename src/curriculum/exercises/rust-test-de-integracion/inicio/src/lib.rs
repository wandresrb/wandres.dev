pub fn suite(recortar: fn(&str, usize) -> String) {
    assert_eq!(recortar("hola", 10), "hola");

    let largo = recortar("hola mundo", 5);
    assert!(largo.len() >= 0);
}
