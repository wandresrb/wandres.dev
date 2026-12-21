impl Sesion<Abierta> {
    pub fn autenticar(self, token: &str) -> Result<Sesion<Autenticada>, (Sesion<Abierta>, ErrorAuth)> {
        match negociar(self.socket.as_ref().unwrap(), token) {
            Ok(()) => Ok(Sesion { socket: self.socket, reintentos: 0, _estado: PhantomData }),
            Err(e) if self.reintentos < 3 => Err((self.subir_reintento(), e)),
            Err(e) => Err((self, e)),
        }
    }

    pub fn cerrar(self) -> Sesion<Cerrada> {
        Sesion { socket: None, reintentos: 0, _estado: PhantomData }
    }
}

impl Sesion<Autenticada> {
    pub fn enviar(&mut self, datos: &[u8]) -> std::io::Result<()> {
        use std::io::Write;
        self.socket.as_mut().unwrap().write_all(datos)
    }

    pub fn cerrar(self) -> Sesion<Cerrada> {
        Sesion { socket: None, reintentos: 0, _estado: PhantomData }
    }
}
