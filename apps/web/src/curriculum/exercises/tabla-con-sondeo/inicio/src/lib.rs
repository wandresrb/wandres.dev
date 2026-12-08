//! Una tabla con sondeo lineal y lápidas.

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
        // Escribe aquí: sigue el sondeo; pasa las lápidas y para en la vacía
        todo!("escribe esta función")
    }

    fn crecer(&mut self) {
        // Escribe aquí: duplica y reinserta solo las vivas
        todo!("escribe esta función")
    }

    fn colocar(&mut self, clave: i64, valor: i64) {
        // Escribe aquí: primera lápida del sondeo, o primera vacía
        todo!("escribe esta función")
    }

    pub fn poner(&mut self, clave: i64, valor: i64) -> Option<i64> {
        // Escribe aquí: reemplaza, o comprueba la carga y coloca
        todo!("escribe esta función")
    }

    pub fn buscar(&self, clave: i64) -> Option<i64> {
        // Escribe aquí: usa posicion
        todo!("escribe esta función")
    }

    pub fn quitar(&mut self, clave: i64) -> Option<i64> {
        // Escribe aquí: deja una lápida
        todo!("escribe esta función")
    }

    pub fn celdas(&self) -> usize {
        self.celdas.len()
    }

    pub fn lapidas(&self) -> usize {
        self.lapidas
    }
}
