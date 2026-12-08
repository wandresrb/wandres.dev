// concepto: direccionamiento-abierto
// error: lapidas-no-cuentan-en-la-carga

#[derive(Clone, Copy, PartialEq)]
enum Celda {
    Vacia,
    Lapida,
    Ocupada(i64, i64),
}

pub struct Tabla {
    celdas: Vec<Celda>,
    vivas: usize,
    lapidas: usize,
}

impl Default for Tabla {
    fn default() -> Self {
        Self { celdas: vec![Celda::Vacia; 8], vivas: 0, lapidas: 0 }
    }
}

impl Tabla {
    pub fn posicion(&self, clave: i64) -> Option<usize> {
        let m = self.celdas.len();
        let inicio = clave.rem_euclid(m as i64) as usize;
        for k in 0..m {
            let i = (inicio + k) % m;
            match self.celdas[i] {
                Celda::Vacia => return None,
                Celda::Ocupada(c, _) if c == clave => return Some(i),
                _ => {}
            }
        }
        None
    }

    fn crecer(&mut self) {
        let m = self.celdas.len();
        let vieja = std::mem::replace(&mut self.celdas, vec![Celda::Vacia; 2 * m]);
        self.vivas = 0;
        self.lapidas = 0;
        for c in vieja {
            if let Celda::Ocupada(k, v) = c {
                self.colocar(k, v);
            }
        }
    }

    fn colocar(&mut self, clave: i64, valor: i64) {
        let m = self.celdas.len();
        let inicio = clave.rem_euclid(m as i64) as usize;
        for k in 0..m {
            let i = (inicio + k) % m;
            match self.celdas[i] {
                Celda::Ocupada(..) => {}
                c => {
                    if c == Celda::Lapida {
                        self.lapidas -= 1;
                    }
                    self.celdas[i] = Celda::Ocupada(clave, valor);
                    self.vivas += 1;
                    return;
                }
            }
        }
    }

    pub fn poner(&mut self, clave: i64, valor: i64) -> Option<i64> {
        if let Some(i) = self.posicion(clave) {
            if let Celda::Ocupada(_, v) = self.celdas[i] {
                self.celdas[i] = Celda::Ocupada(clave, valor);
                return Some(v);
            }
        }
        if 10 * (self.vivas + 1) > 7 * self.celdas.len() {
            self.crecer();
        }
        self.colocar(clave, valor);
        None
    }

    pub fn buscar(&self, clave: i64) -> Option<i64> {
        match self.celdas[self.posicion(clave)?] {
            Celda::Ocupada(_, v) => Some(v),
            _ => None,
        }
    }

    pub fn quitar(&mut self, clave: i64) -> Option<i64> {
        let i = self.posicion(clave)?;
        let v = self.buscar(clave);
        self.celdas[i] = Celda::Lapida;
        self.vivas -= 1;
        self.lapidas += 1;
        v
    }

    pub fn celdas(&self) -> usize {
        self.celdas.len()
    }

    pub fn lapidas(&self) -> usize {
        self.lapidas
    }
}
