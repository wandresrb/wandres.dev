use std::marker::PhantomData;

struct Abierta;
struct Cerrada;

struct Puerta<Estado> {
    _estado: PhantomData<Estado>,
}

impl Puerta<Cerrada> {
    fn abrir(self) -> Puerta<Abierta> { Puerta { _estado: PhantomData } }
}

impl Puerta<Abierta> {
    fn cerrar(self) -> Puerta<Cerrada> { Puerta { _estado: PhantomData } }
}
