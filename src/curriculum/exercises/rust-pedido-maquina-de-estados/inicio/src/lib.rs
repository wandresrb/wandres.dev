pub struct Pedido {
    numero: u32,
}

impl Pedido {
    pub fn nuevo(numero: u32) -> Pedido {
        Pedido { numero }
    }

    pub fn pagar(&mut self) -> bool {
        todo!()
    }

    pub fn enviar(&mut self, guia: &str) -> bool {
        let _ = guia;
        todo!()
    }

    pub fn entregar(&mut self) -> bool {
        todo!()
    }

    pub fn cancelar(&mut self, motivo: &str) -> bool {
        let _ = motivo;
        todo!()
    }

    pub fn guia(&self) -> Option<&str> {
        todo!()
    }

    pub fn rechazados(&self) -> u32 {
        todo!()
    }

    pub fn resumen(&self) -> String {
        format!("pedido {}", self.numero)
    }
}
