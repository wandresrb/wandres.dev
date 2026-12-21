fn media(datos: &[f64]) -> f64 {
    assert!(!datos.is_empty(), "media de un slice vacio: invariante rota");
    datos.iter().sum::<f64>() / datos.len() as f64
}
