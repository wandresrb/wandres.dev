pub enum Encargo {
    AEspera,
    EnCurso { desde: Instant, reintentos: u8 },
    Cerrada { resultado: Resultado },
}

pub fn siguiente(e: Encargo, ev: EventoEncargo) -> Encargo {
    match (e, ev) {
        (Encargo::AEspera, EventoEncargo::Arrancar) => Encargo::EnCurso { desde: Instant::now(), reintentos: 0 },
        (Encargo::EnCurso { .. }, EventoEncargo::Terminar(r)) => Encargo::Cerrada { resultado: r },
        (otro, _) => otro,
    }
}
