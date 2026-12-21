use futures::stream::StreamExt;

// Procesa hasta 8 descargas A LA VEZ, no todas de golpe ni de una en una.
let resultados: Vec<_> = futures::stream::iter(urls)
    .map(|u| async move { descargar(u).await })
    .buffer_unordered(8) // techo de concurrencia: 8 en vuelo
    .collect()
    .await;
