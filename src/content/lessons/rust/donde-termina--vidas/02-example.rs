fn saludo(nombre: &str) -> &str {
    let s = format!("Hola, {nombre}");
    &s
}
