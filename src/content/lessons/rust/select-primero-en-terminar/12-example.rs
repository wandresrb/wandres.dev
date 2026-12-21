let dormir = sleep(Duration::from_secs(30));
tokio::pin!(dormir); // ahora es Unpin-por-referencia y reutilizable
loop {
    tokio::select! {
        msg = canal.recv() => { reiniciar_o_procesar(msg); }
        _ = &mut dormir => { cerrar_por_inactividad(); break; }
    }
}
