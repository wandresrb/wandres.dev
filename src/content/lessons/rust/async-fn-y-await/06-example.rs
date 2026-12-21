async fn registrar(evento: &str) { /* escribe en un log ... */ }

async fn demo() {
    registrar("inicio");        // BUG: crea un Future y lo tira; no registra nada
    registrar("inicio").await;  // correcto: lo avanza hasta el final
}
