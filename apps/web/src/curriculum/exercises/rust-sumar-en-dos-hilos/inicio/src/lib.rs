use std::thread::ThreadId;

#[derive(Debug, PartialEq)]
pub struct Mitad {
    pub suma: i64,
    pub hilo: ThreadId,
}

pub fn sumar_en_dos_hilos(numeros: &[i64]) -> (Mitad, Mitad) {
    let _ = numeros;
    todo!()
}
