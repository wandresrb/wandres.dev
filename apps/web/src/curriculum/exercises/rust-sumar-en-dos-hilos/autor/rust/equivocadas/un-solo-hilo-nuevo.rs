// concepto: rust-hilos-y-send-sync
use std::thread::{self, ThreadId};

#[derive(Debug, PartialEq)]
pub struct Mitad {
    pub suma: i64,
    pub hilo: ThreadId,
}

fn sumar(parte: &[i64]) -> Mitad {
    Mitad {
        suma: parte.iter().sum(),
        hilo: thread::current().id(),
    }
}

pub fn sumar_en_dos_hilos(numeros: &[i64]) -> (Mitad, Mitad) {
    let (izquierda, derecha) = numeros.split_at(numeros.len() / 2);
    thread::scope(|s| {
        let a = s.spawn(|| sumar(izquierda));
        let b = sumar(derecha);
        (a.join().unwrap(), b)
    })
}
