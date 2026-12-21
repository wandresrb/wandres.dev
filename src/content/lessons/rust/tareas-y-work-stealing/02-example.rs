#[tokio::main]
async fn main() {
    // Cien mil tareas concurrentes: impensable con hilos del sistema,
    // trivial con hilos verdes. Cada una son unos cientos de bytes.
    let mut handles = Vec::new();
    for id in 0..100_000u32 {
        handles.push(tokio::spawn(async move {
            tokio::time::sleep(std::time::Duration::from_millis(10)).await;
            id
        }));
    }
    let mut suma = 0u64;
    for h in handles {
        suma += h.await.unwrap() as u64;
    }
    println!("suma: {suma}");
}
