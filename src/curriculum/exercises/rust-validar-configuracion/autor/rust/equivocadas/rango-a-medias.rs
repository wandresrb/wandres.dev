// concepto: rust-errores-propios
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

fn no_es_numero(linea: usize, clave: &str) -> ErrorConfig {
    ErrorConfig::NoEsNumero { linea, clave: String::from(clave) }
}

fn leer_puerto(linea: usize, valor: &str) -> Result<u16, ErrorConfig> {
    let puerto = valor.parse::<u16>().map_err(|_| no_es_numero(linea, "puerto"))?;
    if puerto == u16::MAX {
        return Err(ErrorConfig::FueraDeRango { linea, clave: String::from("puerto") });
    }
    Ok(puerto)
}

fn leer_hilos(linea: usize, valor: &str) -> Result<u32, ErrorConfig> {
    let hilos = valor.parse::<u32>().map_err(|_| no_es_numero(linea, "hilos"))?;
    if hilos > 64 {
        return Err(ErrorConfig::FueraDeRango { linea, clave: String::from("hilos") });
    }
    Ok(hilos)
}

pub fn leer_config(texto: &str) -> Result<Config, ErrorConfig> {
    let mut nombre: Option<String> = None;
    let mut puerto: Option<u16> = None;
    let mut hilos: Option<u32> = None;
    let mut depurar: Option<bool> = None;
    let mut linea = 0;
    for contenido in texto.lines() {
        linea += 1;
        if contenido.trim().is_empty() {
            continue;
        }
        let (clave, valor) = contenido
            .split_once('=')
            .ok_or(ErrorConfig::SinIgual { linea })?;
        let clave = clave.trim();
        let valor = valor.trim();
        let repetida = match clave {
            "nombre" => nombre.is_some(),
            "puerto" => puerto.is_some(),
            "hilos" => hilos.is_some(),
            "depurar" => depurar.is_some(),
            _ => {
                return Err(ErrorConfig::ClaveDesconocida { linea, clave: String::from(clave) });
            }
        };
        if repetida {
            return Err(ErrorConfig::ClaveRepetida { linea, clave: String::from(clave) });
        }
        if valor.is_empty() {
            return Err(ErrorConfig::ValorVacio { linea, clave: String::from(clave) });
        }
        match clave {
            "nombre" => nombre = Some(String::from(valor)),
            "puerto" => puerto = Some(leer_puerto(linea, valor)?),
            "hilos" => hilos = Some(leer_hilos(linea, valor)?),
            _ => {
                let valor = valor
                    .parse::<bool>()
                    .map_err(|_| ErrorConfig::NoEsBooleano { linea })?;
                depurar = Some(valor);
            }
        }
    }
    let nombre = nombre.ok_or(ErrorConfig::Falta { clave: String::from("nombre") })?;
    let puerto = puerto.ok_or(ErrorConfig::Falta { clave: String::from("puerto") })?;
    Ok(Config {
        nombre,
        puerto,
        hilos: hilos.unwrap_or(4),
        depurar: depurar.unwrap_or(false),
    })
}
