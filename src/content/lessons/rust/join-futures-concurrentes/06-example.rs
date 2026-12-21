async fn tablero(cfg: &Config) -> (Metricas, Alertas, Registro) {
    // Tres esperas independientes en paralelo logico; el tablero
    // tarda lo que la mas lenta, no lo que las tres sumadas.
    tokio::join!(cargar_metricas(cfg), cargar_alertas(cfg), cargar_registro(cfg))
}
