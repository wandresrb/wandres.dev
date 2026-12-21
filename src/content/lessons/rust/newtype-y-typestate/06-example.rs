use std::marker::PhantomData;

pub struct Abierta;  // marcadores de estado: tipos de tamano cero
pub struct Cerrada;

pub struct Puerta<Estado> {
    _estado: PhantomData<Estado>,
}

impl Puerta<Cerrada> {
    pub fn new() -> Puerta<Cerrada> {
        Puerta { _estado: PhantomData }
    }
    pub fn abrir(self) -> Puerta<Abierta> {
        Puerta { _estado: PhantomData }
    }
}

impl Puerta<Abierta> {
    pub fn cruzar(&self) { /* solo tiene sentido con la puerta abierta */ }
    pub fn cerrar(self) -> Puerta<Cerrada> {
        Puerta { _estado: PhantomData }
    }
}
