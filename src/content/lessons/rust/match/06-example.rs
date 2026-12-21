enum Semaforo { Rojo, Ambar, Verde }

fn accion(s: Semaforo) -> &'static str {
    match s {
        Semaforo::Rojo => "parar",
        Semaforo::Ambar => "precaucion",
        Semaforo::Verde => "avanzar",
    } // exhaustivo: quita un brazo y no compila
}
