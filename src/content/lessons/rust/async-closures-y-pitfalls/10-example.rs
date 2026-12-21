async fn incrementa_mal(m: &std::sync::Mutex<u64>) {
    let mut g = m.lock().unwrap(); // adquiere el lock
    *g += 1;
    guardar_en_db(*g).await;       // g SIGUE VIVO durante toda la espera
} // g se suelta aqui, demasiado tarde
