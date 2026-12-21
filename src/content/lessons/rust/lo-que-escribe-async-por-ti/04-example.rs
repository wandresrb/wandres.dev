async fn saludo() -> String {
    let nombre = pedir("/nombre").await;
    let idioma = pedir("/idioma").await;
    if idioma == "es" {
        format!("Hola, {nombre}")
    } else {
        format!("Hello, {nombre}")
    }
}
