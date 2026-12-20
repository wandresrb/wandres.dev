// concepto: rust-option
enum Estado {
    Pendiente,
    Pagado,
    Enviado { guia: String },
    Entregado { guia: String },
    Cancelado { motivo: String },
}

pub struct Pedido {
    numero: u32,
    estado: Estado,
    rechazados: u32,
}

impl Pedido {
    pub fn nuevo(numero: u32) -> Pedido {
        Pedido {
            numero,
            estado: Estado::Pendiente,
            rechazados: 0,
        }
    }

    fn cambiar(&mut self, nuevo: Option<Estado>) -> bool {
        match nuevo {
            Some(estado) => {
                self.estado = estado;
                true
            }
            None => {
                self.rechazados += 1;
                false
            }
        }
    }

    pub fn pagar(&mut self) -> bool {
        let nuevo = match self.estado {
            Estado::Pendiente => Some(Estado::Pagado),
            _ => None,
        };
        self.cambiar(nuevo)
    }

    pub fn enviar(&mut self, guia: &str) -> bool {
        let nuevo = match self.estado {
            Estado::Pagado => Some(Estado::Enviado {
                guia: String::from(guia),
            }),
            _ => None,
        };
        self.cambiar(nuevo)
    }

    pub fn entregar(&mut self) -> bool {
        let nuevo = match &self.estado {
            Estado::Enviado { guia } => Some(Estado::Entregado { guia: guia.clone() }),
            _ => None,
        };
        self.cambiar(nuevo)
    }

    pub fn cancelar(&mut self, motivo: &str) -> bool {
        let nuevo = match self.estado {
            Estado::Pendiente | Estado::Pagado => Some(Estado::Cancelado {
                motivo: String::from(motivo),
            }),
            _ => None,
        };
        self.cambiar(nuevo)
    }

    pub fn guia(&self) -> Option<&str> {
        match &self.estado {
            Estado::Enviado { guia } | Estado::Entregado { guia } => Some(guia),
            _ => None,
        }
    }

    pub fn rechazados(&self) -> u32 {
        self.rechazados
    }

    pub fn resumen(&self) -> String {
        let estado = match &self.estado {
            Estado::Pendiente => String::from("pendiente de pago"),
            Estado::Pagado => String::from("pagado"),
            Estado::Enviado { guia } => format!("enviado con la guía {guia}"),
            Estado::Entregado { .. } => String::from("entregado"),
            Estado::Cancelado { motivo } => format!("cancelado ({motivo})"),
        };
        format!("pedido {}: {estado}", self.numero)
    }
}
