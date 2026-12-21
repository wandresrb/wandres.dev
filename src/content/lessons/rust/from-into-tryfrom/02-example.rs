struct Celsius(f64);
struct Kelvin(f64);

impl From<Celsius> for Kelvin {
    fn from(c: Celsius) -> Self {
        Kelvin(c.0 + 273.15)   // conversion exacta, nunca falla
    }
}

fn main() {
    let punto_congelacion = Kelvin::from(Celsius(0.0));   // 273.15
}
