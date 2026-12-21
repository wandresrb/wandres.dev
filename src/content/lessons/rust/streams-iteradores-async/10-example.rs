// then: por cada id del stream, lanza una peticion async y espera su respuesta.
let cuerpos = ids()
    .then(|id| async move { descargar(id).await })
    .collect::<Vec<_>>()
    .await;
