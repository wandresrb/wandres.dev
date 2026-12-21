fn main() {
    let s = String::from("hola mundo");
    // len() y split_whitespace() son metodos de str, no de String:
    let n = s.len();                             // String -> str por deref
    let palabras = s.split_whitespace().count();
    assert_eq!((n, palabras), (10, 2));
}
