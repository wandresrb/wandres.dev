use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

pub struct Archivo {
    pub nombre: String,
    pub texto: String,
}

#[derive(Debug, PartialEq)]
pub struct Conteo {
    pub por_archivo: Vec<(String, usize)>,
    pub frecuencias: HashMap<String, usize>,
}

pub fn palabras(texto: &str) -> Vec<String> {
    texto
        .split(|c: char| !c.is_alphabetic())
        .filter(|p| !p.is_empty())
        .map(|p| p.to_lowercase())
        .collect()
}

struct Parcial {
    por_archivo: Vec<(usize, String, usize)>,
    frecuencias: HashMap<String, usize>,
}

pub fn contar_en_paralelo(archivos: Vec<Archivo>, hilos: usize) -> Conteo {
    let total = archivos.len();
    let cola = Arc::new(Mutex::new(archivos.into_iter().enumerate()));
    let trabajadores: Vec<_> = (0..hilos.max(1))
        .map(|_| {
            let cola = Arc::clone(&cola);
            thread::spawn(move || {
                let mut parcial = Parcial {
                    por_archivo: Vec::new(),
                    frecuencias: HashMap::new(),
                };
                loop {
                    let siguiente = cola.lock().unwrap().next();
                    let Some((i, archivo)) = siguiente else { break };
                    let lista = palabras(&archivo.texto);
                    parcial.por_archivo.push((i, archivo.nombre, lista.len()));
                    for p in lista {
                        *parcial.frecuencias.entry(p).or_insert(0) += 1;
                    }
                }
                parcial
            })
        })
        .collect();

    let mut por_archivo = vec![(String::new(), 0); total];
    let mut frecuencias = HashMap::new();
    for t in trabajadores {
        let parcial = t.join().unwrap();
        for (i, nombre, n) in parcial.por_archivo {
            por_archivo[i] = (nombre, n);
        }
        for (p, n) in parcial.frecuencias {
            *frecuencias.entry(p).or_insert(0) += n;
        }
    }
    Conteo {
        por_archivo,
        frecuencias,
    }
}
