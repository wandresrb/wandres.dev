fn saludo(nombre: Option<&str>) -> String {
    match nombre {
        Some(n) => format!("Hola, {n}"),
        None => "Hola, desconocido".to_string(),
    }
}
