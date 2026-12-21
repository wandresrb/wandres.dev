tokio::select! {
    valor = fuente_a() => {
        // fuente_a gano; fuente_b fue dropeada sin terminar
        procesar(valor);
    }
    valor = fuente_b() => {
        // fuente_b gano; fuente_a fue dropeada sin terminar
        procesar(valor);
    }
}
