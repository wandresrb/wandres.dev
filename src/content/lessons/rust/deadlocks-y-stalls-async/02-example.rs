use tokio::sync::Mutex;
use std::sync::Arc;

async fn transferir(estado: Arc<Mutex<Cuenta>>) {
    let mut guard = estado.lock().await;
    guard.saldo -= 10;
    confirmar_en_red(&guard).await; // MAL: el guard sigue vivo cruzando el await
    guard.saldo += 0;
}
