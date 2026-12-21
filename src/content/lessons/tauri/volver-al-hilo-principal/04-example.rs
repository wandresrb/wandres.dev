let (tx, rx) = tokio::sync::oneshot::channel();
app.run_on_main_thread(move || {
    let pos = ventana.outer_position().ok();
    let _ = tx.send(pos);
})?;
let pos = rx.await.ok().flatten();
