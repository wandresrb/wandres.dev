async fn transferir(estado: Arc<Mutex<Cuenta>>) {
    let snapshot = {
        let mut guard = estado.lock().await;
        guard.saldo -= 10;
        guard.clone()          // copio lo necesario
    };                         // el guard muere aqui, ANTES del await
    confirmar_en_red(&snapshot).await;
}
