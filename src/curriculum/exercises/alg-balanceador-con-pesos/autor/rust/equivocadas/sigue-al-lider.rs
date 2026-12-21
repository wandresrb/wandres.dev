// concepto: pesos-multiplicativos
// error: seguir-al-mejor-del-pasado

pub struct Pesos {
    w: Vec<f64>,
    fallos: Vec<u32>,
    votos: Vec<u8>,
    prediccion: u8,
    errores: u32,
}

impl Pesos {
    pub fn new(n: usize) -> Self {
        Self { w: vec![1.0; n], fallos: vec![0; n], votos: Vec::new(), prediccion: 0, errores: 0 }
    }

    pub fn predice(&mut self, votos: &[u8]) -> u8 {
        let mut suma = [0.0, 0.0];
        for (i, &v) in votos.iter().enumerate() {
            suma[v as usize] += self.w[i];
        }
        let lider = (0..self.w.len()).min_by_key(|&i| self.fallos[i]).unwrap(); self.prediccion = votos[lider];
        self.votos = votos.to_vec();
        self.prediccion
    }

    pub fn resultado(&mut self, real: u8) {
        if self.prediccion != real {
            self.errores += 1;
        }
        for i in 0..self.w.len() {
            if self.votos[i] != real {
                self.w[i] /= 2.0;
                self.fallos[i] += 1;
            }
        }
    }

    pub fn errores(&self) -> u32 {
        self.errores
    }

    pub fn mejor(&self) -> u32 {
        self.fallos.iter().copied().min().unwrap_or(0)
    }
}
