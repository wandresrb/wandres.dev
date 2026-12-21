use tokio::time::{timeout, Duration};

match timeout(Duration::from_secs(5), operacion()).await {
    Ok(v) => v,
    Err(_) => tracing::error!("operacion colgada: posible deadlock o waker perdido"),
}
