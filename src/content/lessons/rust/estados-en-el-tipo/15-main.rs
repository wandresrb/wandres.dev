impl Reproductor {
    fn nuevo(cancion: &str) -> Reproductor {
        Reproductor {
            cancion: String::from(cancion),
            estado: Estado::Detenido,
        }
    }

    fn tocar(&mut self) {
        self.estado = match self.estado {
            Estado::Detenido => Estado::Sonando { segundo: 0 },
            Estado::Sonando { segundo } => Estado::Sonando { segundo },
            Estado::Pausado { segundo } => Estado::Sonando { segundo },
        };
    }

    fn pausar(&mut self) {
        match self.estado {
            Estado::Sonando { segundo } => self.estado = Estado::Pausado { segundo },
            _ => {}
        }
    }

    fn parar(&mut self) {
        self.estado = Estado::Detenido;
    }
}
