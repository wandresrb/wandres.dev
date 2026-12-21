tokio::select! {
    biased; // sondea de arriba abajo; la primera lista gana
    _ = &mut apagado => cerrar(),      // maxima prioridad
    msg = canal.recv() => atender(msg),
}
