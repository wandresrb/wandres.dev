use tokio::time::{sleep, Duration};

tokio::select! {
    res = trabajo() => manejar(res),
    _ = sleep(Duration::from_secs(5)) => {
        // el temporizador gano: trabajo() se dropeo, se cancelo
        eprintln!("agotado el tiempo");
    }
}
