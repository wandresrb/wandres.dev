mod banco {
    pub struct Cuenta {
        pub titular: String,
        saldo: f64,              // privado: nadie fuera de 'banco' lo toca
    }

    impl Cuenta {
        pub fn nueva(titular: String) -> Self {
            Self { titular, saldo: 0.0 }
        }
        pub fn saldo(&self) -> f64 {   // acceso controlado, solo lectura
            self.saldo
        }
    }
}

let c = banco::Cuenta::nueva(String::from("Ada"));
// c.saldo = 1_000_000.0;   // ERROR: 'saldo' es privado
println!("{}", c.saldo());    // OK: vía método público
