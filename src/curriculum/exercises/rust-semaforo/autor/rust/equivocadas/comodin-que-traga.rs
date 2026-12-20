// concepto: rust-enums-y-exhaustividad
#[derive(Debug, PartialEq, Clone, Copy)]
pub enum Semaforo {
    Rojo,
    Verde,
    Amarillo,
    Intermitente,
}

impl Semaforo {
    pub fn siguiente(self) -> Semaforo {
        match self {
            Semaforo::Rojo => Semaforo::Verde,
            Semaforo::Verde => Semaforo::Amarillo,
            _ => Semaforo::Rojo,
        }
    }

    pub fn puede_pasar(self) -> bool {
        match self {
            Semaforo::Verde => true,
            _ => false,
        }
    }
}
