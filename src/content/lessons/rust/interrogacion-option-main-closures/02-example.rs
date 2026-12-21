fn iniciales(nombre: &str, apellido: &str) -> Option<String> {
    let a = nombre.chars().next()?;    // si esta vacio, return None
    let b = apellido.chars().next()?;
    Some(format!("{a}.{b}."))
}
