async fn saludar(id: u64) -> String {
    let nombre = leer_nombre(id).await;    // suspension 1
    let saludo = componer(&nombre).await;  // suspension 2: usa nombre
    saludo
}
