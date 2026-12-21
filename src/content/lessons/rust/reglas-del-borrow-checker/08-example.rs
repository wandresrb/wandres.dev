fn main() {
    let mut cuenta = vec![10, 20];
    let suma: i32 = cuenta.iter().sum(); // préstamo compartido efímero: nace y muere aquí
    cuenta.push(suma);                   // OK: el préstamo de `iter` ya terminó
    println!("{cuenta:?}");              // [10, 20, 30]
}
