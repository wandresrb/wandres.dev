// concepto: colisiones
// error: colision-sobrescribe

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
        clave.rem_euclid(self.cubetas.len() as i64) as usize
    }

    fn crecer(&mut self) {
        let m = self.cubetas.len();
        let vieja = std::mem::replace(&mut self.cubetas, vec![Vec::new(); 2 * m]);
        for (k, v) in vieja.into_iter().flatten() {
            let i = self.indice(k);
            self.cubetas[i].push((k, v));
        }
    }

    pub fn poner(&mut self, clave: i64, valor: i64) -> Option<i64> {
        let i = self.indice(clave);
        if let Some(par) = self.cubetas[i].first_mut() {
            par.0 = clave;
            return Some(std::mem::replace(&mut par.1, valor));
        }
        if 4 * (self.n + 1) > 3 * self.cubetas.len() {
            self.crecer();
        }
        let i = self.indice(clave);
        self.cubetas[i].push((clave, valor));
        self.n += 1;
        None
    }

    pub fn buscar(&self, clave: i64) -> Option<i64> {
        self.cubetas[self.indice(clave)].iter().find(|p| p.0 == clave).map(|p| p.1)
    }

    pub fn quitar(&mut self, clave: i64) -> Option<i64> {
        let i = self.indice(clave);
        let p = self.cubetas[i].iter().position(|p| p.0 == clave)?;
        self.n -= 1;
        Some(self.cubetas[i].remove(p).1)
    }

    pub fn cubetas(&self) -> usize {
        self.cubetas.len()
    }

    pub fn cadena(&self, i: usize) -> Vec<i64> {
        self.cubetas[i].iter().map(|p| p.0).collect()
    }
}
