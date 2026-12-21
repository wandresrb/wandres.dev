async fn trabajo() -> u32 { /* varias etapas con .await */ 0 }

async fn con_limite() {
    // timeout conduce el future; si vence el plazo, DROPEA trabajo().
    // Ese drop ES la cancelacion. No hay nada mas.
    match tokio::time::timeout(Duration::from_secs(2), trabajo()).await {
        Ok(v) => usar(v),
        Err(_) => eprintln!("cancelado por timeout"),
    }
}
