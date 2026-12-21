use std::sync::Mutex;
use std::sync::Arc;

async fn roto(estado: Arc<Mutex<u64>>) {
    let mut guard = estado.lock().unwrap();  // MutexGuard de std: es !Send
    *guard += 1;
    tokio::time::sleep(std::time::Duration::from_millis(10)).await; // sostiene la guarda
    *guard += 1;
} // el future que contiene un MutexGuard !Send tampoco es Send -> spawn lo rechaza
