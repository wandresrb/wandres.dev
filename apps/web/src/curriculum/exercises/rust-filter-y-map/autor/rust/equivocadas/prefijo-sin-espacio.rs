// concepto: rust-iteradores-perezosos
pub fn errores(lineas: &[&str]) -> Vec<String> {
    lineas
        .iter()
        .filter(|linea| linea.starts_with("ERROR"))
        .map(|linea| linea[7..].to_string())
        .collect()
}

pub fn cuantos_avisos(lineas: &[&str]) -> usize {
    lineas
        .iter()
        .filter(|linea| linea.starts_with("AVISO: "))
        .count()
}
