fn main() {
    let mut config = vec!["a".to_string(), "b".to_string()];
    let primera = &config[0];   // préstamo compartido: nace aquí
    config.push("c".to_string()); // ERROR E0502: necesita &mut config
    println!("{primera}");        // ...pero `primera` aún se usa después
}
