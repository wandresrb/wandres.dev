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
            Semaforo::Amarillo => Semaforo::Rojo,
            Semaforo::Intermitente => Semaforo::Intermitente,
        }
    }

    pub fn puede_pasar(self) -> bool {
        match self {
            Semaforo::Rojo => false,
            Semaforo::Verde => true,
            Semaforo::Amarillo => false,
            Semaforo::Intermitente => true,
        }
    }
}
