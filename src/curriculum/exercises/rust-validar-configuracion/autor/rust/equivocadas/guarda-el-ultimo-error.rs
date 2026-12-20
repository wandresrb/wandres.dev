// concepto: rust-operador-interrogacion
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

struct Leido {
    nombre: Option<String>,
    puerto: Option<u16>,
    hilos: Option<u32>,
    depurar: Option<bool>,
}

fn leer_linea(leido: &mut Leido, linea: usize, contenido: &str) -> Result<(), ErrorConfig> {
    let (clave, valor) = contenido
        .split_once('=')
        .ok_or(ErrorConfig::SinIgual { linea })?;
    let clave = clave.trim();
    let valor = valor.trim();
    let repetida = match clave {
        "nombre" => leido.nombre.is_some(),
        "puerto" => leido.puerto.is_some(),
        "hilos" => leido.hilos.is_some(),
        "depurar" => leido.depurar.is_some(),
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
    let no_es_numero = ErrorConfig::NoEsNumero { linea, clave: String::from(clave) };
    let fuera = ErrorConfig::FueraDeRango { linea, clave: String::from(clave) };
    match clave {
        "nombre" => leido.nombre = Some(String::from(valor)),
        "puerto" => {
            let puerto = valor.parse::<u16>().map_err(|_| no_es_numero)?;
            if puerto == 0 {
                return Err(fuera);
            }
            leido.puerto = Some(puerto);
        }
        "hilos" => {
            let hilos = valor.parse::<u32>().map_err(|_| no_es_numero)?;
            if hilos == 0 || hilos > 64 {
                return Err(fuera);
            }
            leido.hilos = Some(hilos);
        }
        _ => {
            let valor = valor
                .parse::<bool>()
                .map_err(|_| ErrorConfig::NoEsBooleano { linea })?;
            leido.depurar = Some(valor);
        }
    }
    Ok(())
}

pub fn leer_config(texto: &str) -> Result<Config, ErrorConfig> {
    let mut leido = Leido { nombre: None, puerto: None, hilos: None, depurar: None };
    let mut ultimo = None;
    let mut linea = 0;
    for contenido in texto.lines() {
        linea += 1;
        if contenido.trim().is_empty() {
            continue;
        }
        if let Err(error) = leer_linea(&mut leido, linea, contenido) {
            ultimo = Some(error);
        }
    }
    if let Some(error) = ultimo {
        return Err(error);
    }
    let nombre = leido.nombre.ok_or(ErrorConfig::Falta { clave: String::from("nombre") })?;
    let puerto = leido.puerto.ok_or(ErrorConfig::Falta { clave: String::from("puerto") })?;
    Ok(Config {
        nombre,
        puerto,
        hilos: leido.hilos.unwrap_or(4),
        depurar: leido.depurar.unwrap_or(false),
    })
}
