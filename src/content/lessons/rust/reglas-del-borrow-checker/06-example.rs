fn main() {
    let mut v = vec![1, 2, 3];

    let lector = &v;
    println!("{}", lector.len()); // ÚLTIMO uso de `lector`: el préstamo acaba AQUÍ

    v.push(4);   // OK: ya no hay ningún préstamo compartido vivo
    println!("{v:?}");
}
