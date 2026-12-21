// Importar un fichero devuelve una etiqueta con el hash raiz
let tag = store.blobs().add_path(ruta_absoluta).await?;

// Un billete empaqueta el hash y la identidad del extremo en una cadena
let ticket = BlobTicket::new(endpoint.id().into(), tag.hash, tag.format);

// Al otro lado, la descarga se pide por hash y se puede reanudar
let downloader = store.downloader(&endpoint);
downloader.download(ticket.hash(), Some(ticket.endpoint_addr().id)).await?;
