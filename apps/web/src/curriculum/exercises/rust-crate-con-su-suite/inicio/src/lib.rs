#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Version {
    mayor: u64,
    menor: u64,
    parche: u64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ErrorVersion {
    Partes(usize),
    NoEsNumero(String),
    CeroALaIzquierda(String),
}

impl Version {
    pub fn nueva(mayor: u64, menor: u64, parche: u64) -> Version {
        Version {
            mayor,
            menor,
            parche,
        }
    }

    pub fn parse(texto: &str) -> Result<Version, ErrorVersion> {
        todo!()
    }

    pub fn mayor(&self) -> u64 {
        self.mayor
    }

    pub fn menor(&self) -> u64 {
        self.menor
    }

    pub fn parche(&self) -> u64 {
        self.parche
    }
}

pub struct Requisito {}

impl Requisito {
    pub fn parse(texto: &str) -> Result<Requisito, ErrorVersion> {
        todo!()
    }

    pub fn acepta(&self, version: &Version) -> bool {
        todo!()
    }
}

pub fn elegir(requisito: &Requisito, publicadas: &[Version]) -> Option<Version> {
    todo!()
}
