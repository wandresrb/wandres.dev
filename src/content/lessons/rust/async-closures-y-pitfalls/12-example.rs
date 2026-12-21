async fn incrementa_bien(m: &std::sync::Mutex<u64>) {
    let valor = {
        let mut g = m.lock().unwrap();
        *g += 1;
        *g
    }; // g se suelta AQUI, antes de cualquier espera
    guardar_en_db(valor).await; // ya no hay lock vivo
}
