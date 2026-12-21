struct Rollback<'a> { cuenta: &'a Cuenta, monto: u64, hecho: bool }

impl Drop for Rollback<'_> {
    fn drop(&mut self) {
        if !self.hecho { self.cuenta.revertir_sincrono(self.monto); } // corre al cancelar
    }
}

let mut guarda = Rollback { cuenta: a, monto, hecho: false };
a.restar(monto).await;
b.sumar(monto).await;
guarda.hecho = true; // llegamos al final: no hay que revertir
