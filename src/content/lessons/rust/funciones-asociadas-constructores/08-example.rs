impl Circulo {
    fn desde_diametro(d: f64) -> Self {
        Self { radio: d / 2.0 }
    }
    fn validado(radio: f64) -> Result<Self, String> {
        if radio > 0.0 {
            Ok(Self { radio })
        } else {
            Err(String::from("el radio debe ser positivo"))
        }
    }
}
