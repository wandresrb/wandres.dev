async fn procesar() {
    // Puede estar corriendo en el worker 2...
    let x = fase_uno().await;
    // ...y despues de este await, reanudarse en el worker 5.
    fase_dos(x).await;
}
