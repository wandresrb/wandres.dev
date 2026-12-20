//! La mayoría ponderada.

pub struct Pesos {
    w: Vec<f64>,
}

impl Pesos {
    pub fn new(n: usize) -> Self {
        Self { w: vec![1.0; n] }
    }

    pub fn predice(&mut self, votos: &[u8]) -> u8 {
        // Escribe aquí: suma el peso de cada lado.
        let _ = votos;
        0
    }

    pub fn resultado(&mut self, real: u8) {
        // Escribe aquí: cuenta errores y divide los pesos de quienes fallaron.
        let _ = real;
    }

    pub fn errores(&self) -> u32 {
        0
    }

    pub fn mejor(&self) -> u32 {
        0
    }
}
