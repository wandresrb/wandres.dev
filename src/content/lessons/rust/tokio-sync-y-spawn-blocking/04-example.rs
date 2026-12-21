use tokio::sync::{mpsc, oneshot};

#[tokio::main]
async fn main() {
    // mpsc: un canal de trabajo con capacidad 32
    let (tx, mut rx) = mpsc::channel::<u32>(32);

    // oneshot: para que la tarea devuelva su total una sola vez
    let (fin_tx, fin_rx) = oneshot::channel::<u32>();

    tokio::spawn(async move {
        let mut suma = 0;
        while let Some(n) = rx.recv().await {   // None cuando se sueltan todos los tx
            suma += n;
        }
        let _ = fin_tx.send(suma);              // responde una vez
    });

    for i in 1..=5 {
        tx.send(i).await.unwrap();
    }
    drop(tx);                                    // cierra el canal: rx.recv dara None

    let total = fin_rx.await.unwrap();
    println!("la tarea sumo {total}");
}
