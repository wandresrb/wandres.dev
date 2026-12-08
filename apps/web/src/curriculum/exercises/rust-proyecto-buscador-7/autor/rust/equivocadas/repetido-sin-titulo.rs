// concepto: rust-traits
pub mod corpus {
    use std::fmt;

    #[derive(Debug, PartialEq)]
    pub struct Documento<'a> {
        pub titulo: &'a str,
        pub cuerpo: &'a str,
    }

    #[derive(Debug, PartialEq)]
    pub struct Linea<'a> {
        pub documento: &'a str,
        pub numero: usize,
        pub texto: &'a str,
    }

    pub fn palabras(texto: &str) -> Vec<&str> {
        let mut lista = Vec::new();
        let mut inicio = None;
        for (i, letra) in texto.char_indices() {
            match (letra.is_alphanumeric(), inicio) {
                (true, None) => inicio = Some(i),
                (false, Some(desde)) => {
                    lista.push(&texto[desde..i]);
                    inicio = None;
                }
                _ => {}
            }
        }
        if let Some(desde) = inicio {
            lista.push(&texto[desde..]);
        }
        lista
    }

    pub fn documentos(corpus: &str) -> Vec<Documento<'_>> {
        let mut lista = Vec::new();
        let mut abierto: Option<(&str, usize)> = None;
        let mut posicion = 0;
        for linea in corpus.split_inclusive('\n') {
            if let Some(titulo) = linea.strip_prefix('#') {
                if let Some((titulo, desde)) = abierto {
                    lista.push(Documento {
                        titulo,
                        cuerpo: &corpus[desde..posicion],
                    });
                }
                abierto = Some((titulo.trim(), posicion + linea.len()));
            }
            posicion += linea.len();
        }
        if let Some((titulo, desde)) = abierto {
            lista.push(Documento {
                titulo,
                cuerpo: &corpus[desde..],
            });
        }
        lista
    }

    impl<'a> Documento<'a> {
        pub fn lineas_con(&self, palabra: &str) -> Vec<Linea<'a>> {
            let mut lista = Vec::new();
            for (i, texto) in self.cuerpo.lines().enumerate() {
                if palabras(texto).contains(&palabra) {
                    lista.push(Linea {
                        documento: self.titulo,
                        numero: i + 1,
                        texto,
                    });
                }
            }
            lista
        }
    }

    pub fn buscar<'a>(corpus: &'a str, palabra: &str) -> Vec<Linea<'a>> {
        let mut lista = Vec::new();
        for documento in documentos(corpus) {
            lista.extend(documento.lineas_con(palabra));
        }
        lista
    }

    #[derive(Debug, PartialEq)]
    pub enum ErrorDeCorpus {
        TextoSinTitulo { linea: usize },
        TituloVacio { linea: usize },
        TituloRepetido { linea: usize, titulo: String },
    }

    impl fmt::Display for ErrorDeCorpus {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            match self {
                ErrorDeCorpus::TextoSinTitulo { linea } => {
                    write!(f, "línea {linea}: hay texto antes del primer título")
                }
                ErrorDeCorpus::TituloVacio { linea } => {
                    write!(f, "línea {linea}: el título está vacío")
                }
                ErrorDeCorpus::TituloRepetido { linea, titulo } => {
                    write!(f, "línea {linea}: un título repetido")
                }
            }
        }
    }

    impl std::error::Error for ErrorDeCorpus {}

    pub fn leer_corpus(corpus: &str) -> Result<Vec<Documento<'_>>, ErrorDeCorpus> {
        let mut titulos: Vec<&str> = Vec::new();
        for (i, linea) in corpus.lines().enumerate() {
            let numero = i + 1;
            match linea.strip_prefix('#') {
                Some(titulo) => {
                    let titulo = titulo.trim();
                    if titulo.is_empty() {
                        return Err(ErrorDeCorpus::TituloVacio { linea: numero });
                    }
                    if titulos.contains(&titulo) {
                        return Err(ErrorDeCorpus::TituloRepetido {
                            linea: numero,
                            titulo: titulo.to_string(),
                        });
                    }
                    titulos.push(titulo);
                }
                None if titulos.is_empty() && !linea.trim().is_empty() => {
                    return Err(ErrorDeCorpus::TextoSinTitulo { linea: numero });
                }
                None => {}
            }
        }
        Ok(documentos(corpus))
    }
}

pub mod ordenes {
    use crate::corpus::{ErrorDeCorpus, leer_corpus, palabras};

    #[derive(Debug, PartialEq)]
    pub enum Modo {
        Lineas,
        Contar,
        Documentos,
    }

    #[derive(Debug, PartialEq)]
    pub struct Opciones {
        pub modo: Modo,
        pub ignorar_mayusculas: bool,
        pub palabra: String,
    }

    #[derive(Debug, PartialEq)]
    pub enum ErrorDeUso {
        OpcionDesconocida(String),
        DosModos,
        SobraUnaPalabra(String),
        FaltaLaPalabra,
    }

    #[derive(Debug, PartialEq)]
    pub enum Error {
        Uso(ErrorDeUso),
        Corpus(ErrorDeCorpus),
    }

    pub fn leer_opciones(args: &[&str]) -> Result<Opciones, ErrorDeUso> {
        let mut modo = None;
        let mut ignorar_mayusculas = false;
        let mut palabra: Option<&str> = None;
        for &arg in args {
            let elegido = match arg {
                "-c" => Some(Modo::Contar),
                "-l" => Some(Modo::Documentos),
                "-i" => {
                    ignorar_mayusculas = true;
                    None
                }
                _ if arg.starts_with('-') => {
                    return Err(ErrorDeUso::OpcionDesconocida(arg.to_string()));
                }
                _ => {
                    if palabra.is_some() {
                        return Err(ErrorDeUso::SobraUnaPalabra(arg.to_string()));
                    }
                    palabra = Some(arg);
                    None
                }
            };
            if let Some(nuevo) = elegido {
                if modo.as_ref().is_some_and(|actual| *actual != nuevo) {
                    return Err(ErrorDeUso::DosModos);
                }
                modo = Some(nuevo);
            }
        }
        let palabra = palabra.ok_or(ErrorDeUso::FaltaLaPalabra)?;
        Ok(Opciones {
            modo: modo.unwrap_or(Modo::Lineas),
            ignorar_mayusculas,
            palabra: palabra.to_string(),
        })
    }

    fn coincide(linea: &str, opciones: &Opciones) -> bool {
        if opciones.ignorar_mayusculas {
            let buscada = opciones.palabra.to_lowercase();
            palabras(linea).iter().any(|p| p.to_lowercase() == buscada)
        } else {
            palabras(linea).contains(&opciones.palabra.as_str())
        }
    }

    pub fn ejecutar(args: &[&str], corpus: &str) -> Result<String, Error> {
        let opciones = leer_opciones(args).map_err(Error::Uso)?;
        let documentos = leer_corpus(corpus).map_err(Error::Corpus)?;
        let mut salida = String::new();
        let mut cuenta = 0;
        for documento in &documentos {
            let mut en_este = false;
            for (i, linea) in documento.cuerpo.lines().enumerate() {
                if !coincide(linea, &opciones) {
                    continue;
                }
                cuenta += 1;
                if opciones.modo == Modo::Lineas {
                    salida.push_str(&format!("{}:{}: {}\n", documento.titulo, i + 1, linea));
                }
                if opciones.modo == Modo::Documentos && !en_este {
                    salida.push_str(&format!("{}\n", documento.titulo));
                }
                en_este = true;
            }
        }
        if opciones.modo == Modo::Contar {
            salida = format!("{cuenta}\n");
        }
        Ok(salida)
    }
}

pub mod indice {
    use crate::corpus::{Documento, documentos, palabras};
    use std::collections::HashMap;
    use std::thread;

    #[derive(Debug, PartialEq)]
    pub struct Resultado<'a> {
        titulo: &'a str,
        puntaje: usize,
    }

    impl Resultado<'_> {
        pub fn titulo(&self) -> &str {
            self.titulo
        }

        pub fn puntaje(&self) -> usize {
            self.puntaje
        }
    }

    pub struct Indice {
        titulos: Vec<String>,
        apariciones: HashMap<String, Vec<(usize, usize)>>,
    }

    impl Indice {
        pub fn nuevo(corpus: &str) -> Indice {
            Indice::de_documentos(&documentos(corpus))
        }

        fn de_documentos(documentos: &[Documento]) -> Indice {
            let mut indice = Indice {
                titulos: Vec::new(),
                apariciones: HashMap::new(),
            };
            for documento in documentos {
                let doc = indice.titulos.len();
                indice.titulos.push(documento.titulo.to_string());
                for (i, linea) in documento.cuerpo.lines().enumerate() {
                    for palabra in palabras(linea) {
                        indice
                            .apariciones
                            .entry(palabra.to_lowercase())
                            .or_default()
                            .push((doc, i + 1));
                    }
                }
            }
            indice
        }

        pub fn juntar(&mut self, otro: Indice) {
            let corrimiento = self.titulos.len();
            self.titulos.extend(otro.titulos);
            for (palabra, lista) in otro.apariciones {
                self.apariciones.entry(palabra).or_default().extend(
                    lista
                        .into_iter()
                        .map(|(doc, linea)| (doc + corrimiento, linea)),
                );
            }
        }

        pub fn en_paralelo(corpus: &str, hilos: usize) -> Indice {
            let documentos = documentos(corpus);
            let tamano = documentos.len().div_ceil(hilos.max(1)).max(1);
            let partes: Vec<Indice> = thread::scope(|s| {
                let manijas: Vec<_> = documentos
                    .chunks(tamano)
                    .map(|parte| s.spawn(move || Indice::de_documentos(parte)))
                    .collect();
                manijas.into_iter().map(|m| m.join().unwrap()).collect()
            });
            let mut indice = Indice::de_documentos(&[]);
            for parte in partes {
                indice.juntar(parte);
            }
            indice
        }

        pub fn documentos(&self) -> usize {
            self.titulos.len()
        }

        pub fn vocabulario(&self) -> usize {
            self.apariciones.len()
        }

        pub fn apariciones(&self, palabra: &str) -> Vec<(usize, usize)> {
            self.apariciones
                .get(&palabra.to_lowercase())
                .cloned()
                .unwrap_or_default()
        }

        pub fn buscar(&self, consulta: &str) -> Vec<Resultado<'_>> {
            let mut buscadas: Vec<String> = palabras(consulta)
                .iter()
                .map(|p| p.to_lowercase())
                .collect();
            buscadas.sort();
            buscadas.dedup();
            if buscadas.is_empty() {
                return Vec::new();
            }
            let mut puntajes: HashMap<usize, (usize, usize)> = HashMap::new();
            for palabra in &buscadas {
                let mut vistos = Vec::new();
                for &(doc, _) in self
                    .apariciones
                    .get(palabra)
                    .map(Vec::as_slice)
                    .unwrap_or(&[])
                {
                    let entrada = puntajes.entry(doc).or_insert((0, 0));
                    entrada.0 += 1;
                    if vistos.last() != Some(&doc) {
                        entrada.1 += 1;
                        vistos.push(doc);
                    }
                }
            }
            let mut resultados: Vec<(usize, usize)> = puntajes
                .into_iter()
                .filter(|(_, (_, palabras))| *palabras == buscadas.len())
                .map(|(doc, (puntaje, _))| (doc, puntaje))
                .collect();
            resultados.sort_by(|a, b| {
                b.1.cmp(&a.1)
                    .then_with(|| self.titulos[a.0].cmp(&self.titulos[b.0]))
                    .then_with(|| a.0.cmp(&b.0))
            });
            resultados
                .into_iter()
                .map(|(doc, puntaje)| Resultado {
                    titulo: &self.titulos[doc],
                    puntaje,
                })
                .collect()
        }
    }
}

pub mod red {
    use std::future::Future;
    use std::pin::Pin;
    use std::task::{Context, Poll, Waker};

    pub struct Conexion {
        peticion: String,
        espera: u32,
    }

    impl Conexion {
        pub fn nueva(peticion: &str, espera: u32) -> Conexion {
            Conexion {
                peticion: peticion.to_string(),
                espera,
            }
        }

        pub fn leer(&mut self) -> Leer<'_> {
            Leer { conexion: self }
        }

        pub fn leer_bloqueando(&mut self) -> String {
            while self.espera > 0 {
                self.espera -= 1;
            }
            std::mem::take(&mut self.peticion)
        }
    }

    pub struct Leer<'a> {
        conexion: &'a mut Conexion,
    }

    impl Future for Leer<'_> {
        type Output = String;

        fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<String> {
            if self.conexion.espera > 0 {
                self.conexion.espera -= 1;
                cx.waker().wake_by_ref();
                Poll::Pending
            } else {
                Poll::Ready(std::mem::take(&mut self.conexion.peticion))
            }
        }
    }

    pub fn correr<F: Future>(tareas: Vec<F>) -> Vec<(usize, F::Output)> {
        let mut pendientes: Vec<(usize, Pin<Box<F>>)> =
            tareas.into_iter().map(Box::pin).enumerate().collect();
        let mut terminadas = Vec::new();
        let mut cx = Context::from_waker(Waker::noop());
        while !pendientes.is_empty() {
            let mut siguen = Vec::new();
            for (i, mut tarea) in pendientes {
                match tarea.as_mut().poll(&mut cx) {
                    Poll::Ready(valor) => terminadas.push((i, valor)),
                    Poll::Pending => siguen.push((i, tarea)),
                }
            }
            pendientes = siguen;
        }
        terminadas
    }

    pub fn block_on<F: Future>(tarea: F) -> F::Output {
        let mut tarea = Box::pin(tarea);
        let mut cx = Context::from_waker(Waker::noop());
        loop {
            if let Poll::Ready(valor) = tarea.as_mut().poll(&mut cx) {
                return valor;
            }
        }
    }
}

pub mod servidor {
    use crate::corpus::palabras;
    use crate::indice::Indice;
    use crate::red::{Conexion, correr};
    use std::fmt;

    #[derive(Debug, PartialEq)]
    enum Peticion<'a> {
        Buscar(&'a str),
        Documentos,
    }

    #[derive(Debug, PartialEq)]
    enum ErrorDePeticion {
        Vacia,
        Desconocida(String),
        FaltaLaConsulta,
        SobraTexto(String),
    }

    impl fmt::Display for ErrorDePeticion {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            match self {
                ErrorDePeticion::Vacia => write!(f, "petición vacía"),
                ErrorDePeticion::Desconocida(orden) => write!(f, "no conozco la orden {orden}"),
                ErrorDePeticion::FaltaLaConsulta => {
                    write!(f, "BUSCAR necesita al menos una palabra")
                }
                ErrorDePeticion::SobraTexto(resto) => {
                    write!(f, "DOCUMENTOS no lleva nada más, y sobra {resto}")
                }
            }
        }
    }

    fn leer_peticion(linea: &str) -> Result<Peticion<'_>, ErrorDePeticion> {
        let linea = linea.trim();
        let (orden, resto) = linea.split_once(' ').unwrap_or((linea, ""));
        let resto = resto.trim();
        match orden {
            "" => Err(ErrorDePeticion::Vacia),
            "BUSCAR" if palabras(resto).is_empty() => Err(ErrorDePeticion::FaltaLaConsulta),
            "BUSCAR" => Ok(Peticion::Buscar(resto)),
            "DOCUMENTOS" if !resto.is_empty() => {
                Err(ErrorDePeticion::SobraTexto(resto.to_string()))
            }
            "DOCUMENTOS" => Ok(Peticion::Documentos),
            _ => Err(ErrorDePeticion::Desconocida(orden.to_string())),
        }
    }

    pub struct Servidor {
        indice: Indice,
    }

    impl Servidor {
        pub fn nuevo(corpus: &str) -> Servidor {
            Servidor {
                indice: Indice::en_paralelo(corpus, 4),
            }
        }

        fn responder(&self, linea: &str) -> String {
            match leer_peticion(linea) {
                Ok(Peticion::Buscar(consulta)) => {
                    let resultados = self.indice.buscar(consulta);
                    let mut respuesta = format!("OK {}", resultados.len());
                    for r in resultados {
                        respuesta.push_str(&format!("\n{} {}", r.puntaje(), r.titulo()));
                    }
                    respuesta
                }
                Ok(Peticion::Documentos) => format!("OK {}", self.indice.documentos()),
                Err(error) => format!("ERROR {error}"),
            }
        }

        pub async fn atender(&self, mut conexion: Conexion) -> String {
            let linea = conexion.leer().await;
            self.responder(&linea)
        }

        pub fn atender_todas(&self, conexiones: Vec<Conexion>) -> Vec<String> {
            let tareas = conexiones.into_iter().map(|c| self.atender(c)).collect();
            correr(tareas)
                .into_iter()
                .map(|(_, respuesta)| respuesta)
                .collect()
        }
    }

    #[cfg(test)]
    mod pruebas {
        use super::*;

        #[test]
        fn las_ordenes_van_en_mayusculas() {
            assert_eq!(
                leer_peticion("buscar rust"),
                Err(ErrorDePeticion::Desconocida(String::from("buscar")))
            );
        }

        #[test]
        fn los_espacios_de_mas_no_importan() {
            assert_eq!(
                leer_peticion("  BUSCAR   rust  "),
                Ok(Peticion::Buscar("rust"))
            );
            assert_eq!(leer_peticion("DOCUMENTOS\r"), Ok(Peticion::Documentos));
        }

        #[test]
        fn una_consulta_sin_palabras() {
            assert_eq!(
                leer_peticion("BUSCAR ¿?"),
                Err(ErrorDePeticion::FaltaLaConsulta)
            );
        }

        #[test]
        fn documentos_no_lleva_nada_mas() {
            assert_eq!(
                leer_peticion("DOCUMENTOS todos"),
                Err(ErrorDePeticion::SobraTexto(String::from("todos")))
            );
        }
    }
}

pub use corpus::ErrorDeCorpus;
pub use indice::Resultado;

pub struct Buscador {
    indice: indice::Indice,
}

impl Buscador {
    pub fn desde_corpus(corpus: &str) -> Result<Buscador, ErrorDeCorpus> {
        corpus::leer_corpus(corpus)?;
        Ok(Buscador {
            indice: indice::Indice::en_paralelo(corpus, 4),
        })
    }

    pub fn documentos(&self) -> usize {
        self.indice.documentos()
    }

    pub fn buscar(&self, consulta: &str) -> Vec<Resultado<'_>> {
        self.indice.buscar(consulta)
    }
}
