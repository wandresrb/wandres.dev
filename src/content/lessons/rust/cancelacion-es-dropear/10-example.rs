loop {
    tokio::select! {
        _ = token.cancelled() => { limpieza_ordenada().await; break; }
        trabajo = cola.recv() => procesar(trabajo).await,
    }
}
