// concepto: rust-modulos-y-visibilidad
pub mod version {
    use std::fmt;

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
            let partes: Vec<&str> = texto.split('.').collect();
            if partes.len() != 3 {
                return Err(ErrorVersion::Partes(partes.len()));
            }
            let mayor = numero(partes[0])?;
            let menor = numero(partes[1])?;
            let parche = numero(partes[2])?;
            Ok(Version::nueva(mayor, menor, parche))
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

    fn numero(parte: &str) -> Result<u64, ErrorVersion> {
        if parte.is_empty() || !parte.chars().all(|c| c.is_ascii_digit()) {
            return Err(ErrorVersion::NoEsNumero(parte.to_string()));
        }
        if parte.len() > 1 && parte.starts_with('0') {
            return Err(ErrorVersion::CeroALaIzquierda(parte.to_string()));
        }
        parte
            .parse()
            .map_err(|_| ErrorVersion::NoEsNumero(parte.to_string()))
    }

    impl PartialOrd for Version {
        fn partial_cmp(&self, otra: &Version) -> Option<std::cmp::Ordering> {
            Some(self.cmp(otra))
        }
    }

    impl Ord for Version {
        fn cmp(&self, otra: &Version) -> std::cmp::Ordering {
            self.to_string().cmp(&otra.to_string())
        }
    }

    impl fmt::Display for Version {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            write!(f, "{}.{}.{}", self.mayor, self.menor, self.parche)
        }
    }
}

pub mod requisito {
    use crate::version::{ErrorVersion, Version};

    enum Operador {
        Compatible,
        Tilde,
        Exacto,
    }

    pub struct Requisito {
        operador: Operador,
        base: Version,
    }

    impl Requisito {
        pub fn parse(texto: &str) -> Result<Requisito, ErrorVersion> {
            let (operador, resto) = if let Some(resto) = texto.strip_prefix('^') {
                (Operador::Compatible, resto)
            } else if let Some(resto) = texto.strip_prefix('~') {
                (Operador::Tilde, resto)
            } else if let Some(resto) = texto.strip_prefix('=') {
                (Operador::Exacto, resto)
            } else {
                (Operador::Compatible, texto)
            };
            let base = Version::parse(resto)?;
            Ok(Requisito { operador, base })
        }

        pub fn acepta(&self, version: &Version) -> bool {
            let base = &self.base;
            if version < base {
                return false;
            }
            match self.operador {
                Operador::Exacto => version == base,
                Operador::Tilde => {
                    version.mayor() == base.mayor() && version.menor() == base.menor()
                }
                Operador::Compatible => {
                    if base.mayor() > 0 {
                        version.mayor() == base.mayor()
                    } else if base.menor() > 0 {
                        version.mayor() == 0 && version.menor() == base.menor()
                    } else {
                        version == base
                    }
                }
            }
        }
    }
}

pub use requisito::Requisito;
pub use version::{ErrorVersion, Version};

pub fn elegir(requisito: &Requisito, publicadas: &[Version]) -> Option<Version> {
    publicadas
        .iter()
        .filter(|v| requisito.acepta(v))
        .max()
        .copied()
}
