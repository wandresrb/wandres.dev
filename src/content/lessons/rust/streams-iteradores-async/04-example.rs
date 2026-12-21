use tokio_stream::StreamExt;

async fn sumar(mut s: impl Stream<Item = u32> + Unpin) -> u32 {
    let mut total = 0;
    while let Some(n) = s.next().await { // cede en cada espera
        total += n; // corre cuando hay valor; None termina el bucle
    }
    total
}
