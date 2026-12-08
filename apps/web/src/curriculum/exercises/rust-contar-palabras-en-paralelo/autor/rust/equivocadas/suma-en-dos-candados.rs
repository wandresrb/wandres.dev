// concepto: rust-arc-mutex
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

pub fn contar_en_paralelo(archivos: Vec<Archivo>, hilos: usize) -> Conteo {
    let total = archivos.len();
    let cola = Arc::new(Mutex::new(archivos.into_iter().enumerate()));
    let frecuencias = Arc::new(Mutex::new(HashMap::new()));
    let trabajadores: Vec<_> = (0..hilos.max(1))
        .map(|_| {
            let cola = Arc::clone(&cola);
            let frecuencias = Arc::clone(&frecuencias);
            thread::spawn(move || {
                let mut por_archivo = Vec::new();
                loop {
                    let siguiente = cola.lock().unwrap().next();
                    let Some((i, archivo)) = siguiente else { break };
                    let lista = palabras(&archivo.texto);
                    por_archivo.push((i, archivo.nombre, lista.len()));
                    for p in lista {
                        let n = frecuencias.lock().unwrap().get(&p).copied().unwrap_or(0);
                        frecuencias.lock().unwrap().insert(p, n + 1);
                    }
                }
                por_archivo
            })
        })
        .collect();

    let mut por_archivo = vec![(String::new(), 0); total];
    for t in trabajadores {
        for (i, nombre, n) in t.join().unwrap() {
            por_archivo[i] = (nombre, n);
        }
    }
    let frecuencias = frecuencias.lock().unwrap().clone();
    Conteo {
        por_archivo,
        frecuencias,
    }
}
