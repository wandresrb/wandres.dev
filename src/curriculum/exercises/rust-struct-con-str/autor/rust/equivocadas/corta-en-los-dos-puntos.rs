// concepto: rust-structs-con-referencias
pub struct Cita<'a> {
    pub autor: &'a str,
    pub texto: &'a str,
}

impl<'a> Cita<'a> {
    pub fn nueva(linea: &'a str) -> Cita<'a> {
        match linea.find(':') {
            Some(i) => Cita {
                autor: &linea[..i],
                texto: &linea[i + 1..],
            },
            None => Cita {
                autor: "",
                texto: linea,
            },
        }
    }

    pub fn texto(&self) -> &'a str {
        self.texto
    }
}
