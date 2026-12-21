use tokio::time::{sleep, Duration};

async fn descargar(nombre: &str) -> String {
    sleep(Duration::from_millis(100)).await; // simula la latencia de la red
    format!("datos de {nombre}")
}

#[tokio::main]
async fn main() {
    let datos = descargar("informe").await;
    println!("{datos}");
}
