struct Registro { lineas: Vec<String> }

impl Registro {
    // Edicion 2024: el impl Iterator captura la region de &self por defecto, sin + '_.
    fn no_vacias(&self) -> impl Iterator<Item = &str> {
        self.lineas.iter().map(String::as_str).filter(|s| !s.is_empty())
    }
}
