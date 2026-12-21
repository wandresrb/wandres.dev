fn main() {
    let mut config = vec!["a".to_string(), "b".to_string()];
    let primera = &config[0];
    println!("{primera}");        // ÚLTIMO uso del compartido: aquí muere el préstamo
    config.push("c".to_string()); // OK: el &mut ya no se solapa con ningún &
}
