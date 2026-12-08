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
    let todos: Arc<Vec<(usize, String, String)>> = Arc::new(
        archivos
            .into_iter()
            .enumerate()
            .map(|(i, a)| (i, a.nombre, a.texto))
            .collect(),
    );
    let trabajadores: Vec<_> = (0..hilos.max(1))
        .map(|_| {
            let todos = Arc::clone(&todos);
            thread::spawn(move || {
                let mut por_archivo = Vec::new();
                let mut frecuencias: HashMap<String, usize> = HashMap::new();
                for (i, nombre, texto) in todos.iter() {
                    let lista = palabras(texto);
                    por_archivo.push((*i, nombre.clone(), lista.len()));
                    for p in lista {
                        *frecuencias.entry(p).or_insert(0) += 1;
                    }
                }
                (por_archivo, frecuencias)
            })
        })
        .collect();

    let mut por_archivo = vec![(String::new(), 0); total];
    let mut frecuencias = HashMap::new();
    for t in trabajadores {
        let (parte, cuenta) = t.join().unwrap();
        for (i, nombre, n) in parte {
            por_archivo[i] = (nombre, n);
        }
        for (p, n) in cuenta {
            *frecuencias.entry(p).or_insert(0) += n;
        }
    }
    Conteo {
        por_archivo,
        frecuencias,
    }
}
