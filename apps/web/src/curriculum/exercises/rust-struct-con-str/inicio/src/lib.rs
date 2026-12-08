pub struct Cita {
    pub autor: &str,
    pub texto: &str,
}

impl Cita {
    pub fn nueva(linea: &str) -> Cita {
        match linea.find(": ") {
            Some(i) => Cita {
                autor: &linea[..i],
                texto: &linea[i + 2..],
            },
            None => Cita {
                autor: "",
                texto: linea,
            },
        }
    }

    pub fn texto(&self) -> &str {
        self.texto
    }
}
