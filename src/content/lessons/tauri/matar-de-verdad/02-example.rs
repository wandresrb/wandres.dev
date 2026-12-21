pub async fn terminar(child: &mut Child) {
    let _ = child.pedir_terminacion();                 // paso 1
    match timeout(Duration::from_secs(3), child.wait()).await {
        Ok(_) => {}                                     // terminó solo
        Err(_) => { let _ = child.kill().await; }        // paso 2
    }
}
