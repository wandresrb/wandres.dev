use std::sync::Arc;
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let contador = Arc::new(Mutex::new(0u64));
    let mut handles = Vec::new();

    for _ in 0..8 {
        let c = Arc::clone(&contador);
        handles.push(tokio::spawn(async move {
            let mut guard = c.lock().await;   // cede si el candado esta ocupado
            *guard += 1;
        }));
    }
    for h in handles {
        h.await.unwrap();
    }
    println!("total: {}", *contador.lock().await);
}
