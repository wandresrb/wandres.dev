fn main() {
    let mut v = vec![1, 2, 3];
    let primero = &v[0];   // el préstamo nace
    println!("{primero}"); // ...y muere AQUÍ, en su último uso
    v.push(4);             // OK: cuando se pide el &mut, ya no hay préstamo vivo
    println!("{v:?}");     // [1, 2, 3, 4]
}
