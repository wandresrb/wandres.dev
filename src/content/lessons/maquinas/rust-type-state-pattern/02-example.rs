use std::marker::PhantomData;
use std::net::TcpStream;

pub struct Cerrada;
pub struct Abierta;
pub struct Autenticada;

pub struct Sesion<E> {
    socket: Option<TcpStream>,
    reintentos: u8,
    _estado: PhantomData<E>,
}

impl Sesion<Cerrada> {
    pub fn nueva() -> Self { Sesion { socket: None, reintentos: 0, _estado: PhantomData } }

    pub fn conectar(self, destino: &str) -> std::io::Result<Sesion<Abierta>> {
        let socket = TcpStream::connect(destino)?;
        Ok(Sesion { socket: Some(socket), reintentos: 0, _estado: PhantomData })
    }
}
