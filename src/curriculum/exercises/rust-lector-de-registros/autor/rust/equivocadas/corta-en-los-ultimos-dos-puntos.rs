// concepto: rust-structs-con-referencias
const NIVELES: [&str; 3] = ["INFO", "WARN", "ERROR"];

#[derive(Debug, PartialEq)]
pub struct Registro<'a> {
    pub nivel: &'a str,
    pub origen: &'a str,
    pub mensaje: &'a str,
}

pub struct Lector<'a> {
    resto: &'a str,
}

fn leer(linea: &str) -> Option<Registro<'_>> {
    let (nivel, resto) = linea.split_once(' ')?;
    if !NIVELES.contains(&nivel) {
        return None;
    }
    let (origen, mensaje) = resto.rsplit_once(": ")?;
    if origen.is_empty() || origen.contains(' ') {
        return None;
    }
    Some(Registro {
        nivel,
        origen,
        mensaje: mensaje.trim(),
    })
}

impl<'a> Lector<'a> {
    pub fn nuevo(texto: &'a str) -> Lector<'a> {
        Lector { resto: texto }
    }

    pub fn siguiente(&mut self) -> Option<Registro<'a>> {
        while !self.resto.is_empty() {
            let (linea, resto) = match self.resto.split_once('\n') {
                Some(partes) => partes,
                None => (self.resto, ""),
            };
            self.resto = resto;
            if let Some(registro) = leer(linea.trim_end()) {
                return Some(registro);
            }
        }
        None
    }
}

pub fn de_nivel<'a>(texto: &'a str, nivel: &str) -> Vec<Registro<'a>> {
    let mut lector = Lector::nuevo(texto);
    let mut encontrados = Vec::new();
    while let Some(registro) = lector.siguiente() {
        if registro.nivel == nivel {
            encontrados.push(registro);
        }
    }
    encontrados
}

pub fn mensaje_mas_largo(texto: &str) -> Option<&str> {
    let mut lector = Lector::nuevo(texto);
    let mut mejor: Option<&str> = None;
    while let Some(registro) = lector.siguiente() {
        let gana = match mejor {
            Some(m) => registro.mensaje.len() > m.len(),
            None => true,
        };
        if gana {
            mejor = Some(registro.mensaje);
        }
    }
    mejor
}
