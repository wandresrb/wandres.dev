loop {
    tokio::select! {
        msg = canal.recv() => match msg {
            Some(m) => procesar(m),
            None => break, // el canal se cerro
        },
        _ = &mut apagado => break, // llego la senal: sal del bucle
    }
}
