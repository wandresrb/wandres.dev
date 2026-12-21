let flujo = crear_stream();
tokio::pin!(flujo); // ahora next() lo acepta
while let Some(x) = flujo.next().await {
    manejar(x);
}
