use tokio::time::{sleep, timeout, Duration};

async fn con_plazos() {
    // sleep: cede la tarea 100 ms sin bloquear el hilo trabajador
    sleep(Duration::from_millis(100)).await;

    // timeout: envuelve un future y falla si tarda mas de la cuenta
    let r = timeout(Duration::from_secs(2), sleep(Duration::from_secs(5))).await;
    assert!(r.is_err()); // el plazo vencio antes de completarse el future
}
