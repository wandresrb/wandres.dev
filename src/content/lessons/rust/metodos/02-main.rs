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
}
