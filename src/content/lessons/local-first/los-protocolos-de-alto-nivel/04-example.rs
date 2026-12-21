// El tema es un identificador de 32 bytes y hace falta al menos un par semilla
let (sender, mut receiver) = gossip
    .subscribe(topic_id, pares_semilla)
    .await?
    .split();

receiver.joined().await?; // sin vecinos, difundir no sirve de nada
sender.broadcast(mensaje.into()).await?;
