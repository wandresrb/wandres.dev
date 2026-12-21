impl Cuenta {
    fn abrir(titular: &str) -> Cuenta {
        Cuenta {
            titular: String::from(titular),
            saldo: 0,
        }
    }

    fn describir(&self) -> String {
        format!("{} tiene {}", self.titular, self.saldo)
    }

    fn depositar(&mut self, monto: u64) {
        self.saldo = self.saldo + monto;
    }

    fn cerrar(self) -> u64 {
        self.saldo
    }
}

fn main() {
    let mut a = Cuenta::abrir("Ada");
    a.depositar(500);
    println!("{}", a.describir());
    let dinero = a.cerrar();
    println!("Se entregan {dinero}");
}
