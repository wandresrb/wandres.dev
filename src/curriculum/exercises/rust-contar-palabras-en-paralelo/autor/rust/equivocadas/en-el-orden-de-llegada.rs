// concepto: rust-canales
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
    let cola = Arc::new(Mutex::new(archivos.into_iter()));
    let (tx, rx) = std::sync::mpsc::channel();
    for _ in 0..hilos.max(1) {
        let cola = Arc::clone(&cola);
        let tx = tx.clone();
        thread::spawn(move || {
            loop {
                let siguiente = cola.lock().unwrap().next();
                let Some(archivo) = siguiente else { break };
                let lista = palabras(&archivo.texto);
                tx.send((archivo.nombre, lista)).unwrap();
            }
        });
    }
    drop(tx);
    let mut por_archivo = Vec::new();
    let mut frecuencias = HashMap::new();
    for (nombre, lista) in rx {
        por_archivo.push((nombre, lista.len()));
        for p in lista {
            *frecuencias.entry(p).or_insert(0) += 1;
        }
    }
    Conteo {
        por_archivo,
        frecuencias,
    }
}
