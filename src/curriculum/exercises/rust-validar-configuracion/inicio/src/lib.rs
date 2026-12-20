#[derive(Debug, PartialEq)]
pub struct Config {
    pub nombre: String,
    pub puerto: u16,
    pub hilos: u32,
    pub depurar: bool,
}

#[derive(Debug, PartialEq)]
pub enum ErrorConfig {
    SinIgual { linea: usize },
    ClaveDesconocida { linea: usize, clave: String },
    ClaveRepetida { linea: usize, clave: String },
    ValorVacio { linea: usize, clave: String },
    NoEsNumero { linea: usize, clave: String },
    FueraDeRango { linea: usize, clave: String },
    NoEsBooleano { linea: usize },
    Falta { clave: String },
}

pub fn leer_config(texto: &str) -> Result<Config, ErrorConfig> {
    let _ = texto;
    todo!()
}
