pub enum SesionCualquiera {
    Cerrada(Sesion<Cerrada>),
    Abierta(Sesion<Abierta>),
    Autenticada(Sesion<Autenticada>),
}

impl SesionCualquiera {
    pub fn atender(self, evento: Evento) -> SesionCualquiera {
        match (self, evento) {
            (SesionCualquiera::Cerrada(s), Evento::Conectar(d)) => match s.conectar(&d) {
                Ok(abierta) => SesionCualquiera::Abierta(abierta),
                Err(_) => SesionCualquiera::Cerrada(Sesion::nueva()),
            },
            (otro, _) => otro,
        }
    }
}
