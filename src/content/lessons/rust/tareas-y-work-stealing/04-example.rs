use tokio::time::{sleep, Duration};

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        sleep(Duration::from_secs(1)).await;
        "terminado"
    });

    // observar sin esperar
    if !handle.is_finished() {
        println!("aun corriendo");
    }

    // cancelar: pide el fin de la tarea en su proximo punto de suspension
    handle.abort();

    match handle.await {
        Ok(valor) => println!("produjo {valor}"),
        Err(e) if e.is_cancelled() => println!("fue cancelada"),
        Err(e) if e.is_panic() => println!("entro en panico"),
        Err(_) => println!("otro fallo de join"),
    }
}
