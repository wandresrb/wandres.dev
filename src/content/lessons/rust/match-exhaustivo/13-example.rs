enum Semaforo { Rojo, Ambar, Verde }

fn instruccion(s: Semaforo) -> &'static str {
    let etiqueta = match s {
        Semaforo::Rojo => "detente",
        Semaforo::Ambar => "precaución",
        Semaforo::Verde => "avanza",
    };            // etiqueta: &str, decidido por el match completo
    etiqueta
}
