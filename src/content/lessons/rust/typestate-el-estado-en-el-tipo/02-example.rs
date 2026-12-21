use std::marker::PhantomData;

pub struct Cerrada;   // marcadores de estado: tipos de tamano cero
pub struct Abierta;

pub struct Conexion<S> {
    host: String,                 // el dato real viaja entre estados
    _estado: PhantomData<S>,
}

impl Conexion<Cerrada> {
    pub fn nueva(host: String) -> Conexion<Cerrada> {
        Conexion { host, _estado: PhantomData }
    }
    pub fn abrir(self) -> Conexion<Abierta> {          // consume la cerrada
        // aqui ocurriria el handshake real usando self.host
        Conexion { host: self.host, _estado: PhantomData }
    }
}

impl Conexion<Abierta> {
    pub fn enviar(&self, _datos: &[u8]) { /* solo con la conexion abierta */ }
    pub fn cerrar(self) -> Conexion<Cerrada> {         // consume la abierta
        Conexion { host: self.host, _estado: PhantomData }
    }
}
