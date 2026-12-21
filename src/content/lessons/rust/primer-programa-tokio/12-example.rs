use tokio::time::{sleep, Duration};

async fn descargar(nombre: &str) -> String {
    sleep(Duration::from_millis(100)).await;
    format!("datos de {nombre}")
}

#[tokio::main]
async fn main() {
    // Secuencial: 100 + 100 = 200 ms
    let a = descargar("A").await;
    let b = descargar("B").await;
    println!("secuencial: {a}, {b}");

    // Concurrente: max(100, 100) = 100 ms
    let (a, b) = tokio::join!(descargar("A"), descargar("B"));
    println!("concurrente: {a}, {b}");
}
