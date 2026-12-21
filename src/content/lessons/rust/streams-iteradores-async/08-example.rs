use tokio_stream::StreamExt;

let resumen: Vec<String> = eventos()
    .filter(|e| e.nivel >= Nivel::Warn) // conserva solo los graves
    .map(|e| e.mensaje)                 // transforma cada elemento
    .take(100)                          // corta a los primeros 100
    .collect()                          // consume: recorre y acumula
    .await;                             // collect sobre un stream es async
