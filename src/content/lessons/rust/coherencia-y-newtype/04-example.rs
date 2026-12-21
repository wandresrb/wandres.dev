struct Temperatura(f64);

impl std::fmt::Display for Temperatura {   // trait ajeno, tipo propio: OK
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "{} grados", self.0)
    }
}
