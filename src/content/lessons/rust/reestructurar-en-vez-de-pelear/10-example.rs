fn main() {
    let mut config = vec![10, 20, 30];

    // Extrae lo que necesites del préstamo compartido y termina con él...
    let total: i32 = config.iter().sum(); // préstamo efímero: nace y muere en esta línea

    // ...antes de pedir el préstamo mutable.
    config.push(total);   // OK: ningún préstamo compartido sigue vivo
    println!("{config:?}"); // [10, 20, 30, 60]
}
