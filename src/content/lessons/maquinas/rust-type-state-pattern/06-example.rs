mod sellado {
    pub trait Sellado {}
}

pub trait EstadoDeSesion: sellado::Sellado {}

impl sellado::Sellado for Cerrada {}
impl sellado::Sellado for Abierta {}
impl sellado::Sellado for Autenticada {}
impl EstadoDeSesion for Cerrada {}
impl EstadoDeSesion for Abierta {}
impl EstadoDeSesion for Autenticada {}
