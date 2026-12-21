use tokio::task;

async fn hash_costoso(datos: Vec<u8>) -> u64 {
    // Trabajo CPU-bound: se va a un hilo del pool de bloqueo,
    // no a un trabajador del scheduler async.
    task::spawn_blocking(move || {
        let mut h = 0u64;
        for b in datos {
            h = h.wrapping_mul(31).wrapping_add(b as u64);
        }
        h
    })
    .await
    .unwrap()   // JoinHandle, como el de spawn: Result por si hubo panico
}
