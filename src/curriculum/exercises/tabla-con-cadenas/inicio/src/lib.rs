//! Una tabla hash con encadenamiento y rehash.

pub struct Tabla {
    cubetas: Vec<Vec<(i64, i64)>>,
    n: usize,
}

impl Default for Tabla {
    fn default() -> Self {
        Self { cubetas: vec![Vec::new(); 4], n: 0 }
    }
}

impl Tabla {
    fn indice(&self, clave: i64) -> usize {
        // Escribe aquí: sirve para claves negativas
        todo!("escribe esta función")
    }

    fn crecer(&mut self) {
        // Escribe aquí: duplica y recoloca cada clave
        todo!("escribe esta función")
    }

    pub fn poner(&mut self, clave: i64, valor: i64) -> Option<i64> {
        // Escribe aquí: reemplaza, o crece si hace falta e inserta
        todo!("escribe esta función")
    }

    pub fn buscar(&self, clave: i64) -> Option<i64> {
        // Escribe aquí: recorre la cadena comparando claves
        todo!("escribe esta función")
    }

    pub fn quitar(&mut self, clave: i64) -> Option<i64> {
        // Escribe aquí: borra de la cadena
        todo!("escribe esta función")
    }

    pub fn cubetas(&self) -> usize {
        self.cubetas.len()
    }

    pub fn cadena(&self, i: usize) -> Vec<i64> {
        self.cubetas[i].iter().map(|p| p.0).collect()
    }
}
