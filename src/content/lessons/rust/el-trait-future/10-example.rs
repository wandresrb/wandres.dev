async fn exterior() -> u32 {
    let a = interior_a().await;   // sin runtime que sondee, nada de esto corre
    let b = interior_b().await;
    a + b
}
// exterior() solo CONSTRUYE una maquina que anida las de interior_a e interior_b.
// Ninguna ha empezado: todo aguarda al primer poll de la raiz.
