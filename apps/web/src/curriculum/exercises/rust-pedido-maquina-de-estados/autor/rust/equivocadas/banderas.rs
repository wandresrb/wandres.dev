// concepto: rust-enums-y-exhaustividad
pub struct Pedido {
    numero: u32,
    pagado: bool,
    enviado: bool,
    entregado: bool,
    cancelado: bool,
    guia: String,
    motivo: String,
    rechazados: u32,
}

impl Pedido {
    pub fn nuevo(numero: u32) -> Pedido {
        Pedido {
            numero,
            pagado: false,
            enviado: false,
            entregado: false,
            cancelado: false,
            guia: String::new(),
            motivo: String::new(),
            rechazados: 0,
        }
    }

    fn rechazar(&mut self) -> bool {
        self.rechazados += 1;
        false
    }

    pub fn pagar(&mut self) -> bool {
        if self.pagado || self.cancelado {
            return self.rechazar();
        }
        self.pagado = true;
        true
    }

    pub fn enviar(&mut self, guia: &str) -> bool {
        if !self.pagado || self.enviado || self.cancelado {
            return self.rechazar();
        }
        self.enviado = true;
        self.guia = String::from(guia);
        true
    }

    pub fn entregar(&mut self) -> bool {
        if !self.enviado || self.entregado {
            return self.rechazar();
        }
        self.entregado = true;
        true
    }

    pub fn cancelar(&mut self, motivo: &str) -> bool {
        if self.entregado || self.cancelado {
            return self.rechazar();
        }
        self.cancelado = true;
        self.motivo = String::from(motivo);
        true
    }

    pub fn guia(&self) -> Option<&str> {
        if self.enviado && !self.entregado {
            Some(&self.guia)
        } else {
            None
        }
    }

    pub fn rechazados(&self) -> u32 {
        self.rechazados
    }

    pub fn resumen(&self) -> String {
        let estado = if self.cancelado {
            format!("cancelado ({})", self.motivo)
        } else if self.entregado {
            String::from("entregado")
        } else if self.enviado {
            format!("enviado con la guía {}", self.guia)
        } else if self.pagado {
            String::from("pagado")
        } else {
            String::from("pendiente de pago")
        };
        format!("pedido {}: {estado}", self.numero)
    }
}
