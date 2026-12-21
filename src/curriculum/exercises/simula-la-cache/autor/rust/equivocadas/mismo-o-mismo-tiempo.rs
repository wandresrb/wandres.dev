// concepto: localidad-de-memoria
// error: mismo-o-mismo-tiempo

const LINEA: u64 = 64;

#[derive(Default)]
pub struct Cache {
    capacidad: usize,
    lineas: Vec<u64>,
    fallos: u64,
}

impl Cache {
    pub fn nueva(capacidad: usize) -> Self {
        Self { capacidad, ..Self::default() }
    }

    pub fn leer(&mut self, direccion: u64) -> bool {
        let linea = direccion;
        if let Some(i) = self.lineas.iter().position(|l| *l == linea) {
            self.lineas.remove(i);
            self.lineas.push(linea);
            return true;
        }
        self.fallos += 1;
        if self.lineas.len() == self.capacidad {
            self.lineas.remove(0);
        }
        self.lineas.push(linea);
        false
    }

    pub fn fallos(&self) -> u64 {
        self.fallos
    }
}
