async fn saludar(id: u64) -> String {
    let nombre = leer_nombre(id).await;   // punto de suspension 1
    let saludo = componer(&nombre).await; // punto de suspension 2
    saludo
}
