pub fn suite(recortar: fn(&str, usize) -> String) {
    assert_eq!(recortar("hola", 10), "hola");
    assert_eq!(recortar("hola", 4), "hola");
    assert_eq!(recortar("hola mundo", 5), "hola…");
    assert_eq!(recortar("canción", 7), "canción");
    assert_eq!(recortar("añadir", 3), "añ…");
    assert_eq!(recortar("hola", 0), "");
    assert_eq!(recortar("", 0), "");
}
