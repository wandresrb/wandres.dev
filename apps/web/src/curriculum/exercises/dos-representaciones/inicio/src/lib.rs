//! La misma secuencia con dos representaciones.

pub trait Secuencia {
    fn agregar(&mut self, v: i32);
    fn leer(&mut self, i: usize) -> Option<i32>;
    fn quitar_primero(&mut self) -> Option<i32>;
    fn pasos(&self) -> u64;
}

#[derive(Default)]
pub struct EnArray {
    valores: Vec<i32>,
    pasos: u64,
}

impl Secuencia for EnArray {
    fn agregar(&mut self, v: i32) {
        // Escribe aquí: pon v al final
        todo!("escribe esta función")
    }

    fn leer(&mut self, i: usize) -> Option<i32> {
        // Escribe aquí: suma 1 paso si la posición existe
        todo!("escribe esta función")
    }

    fn quitar_primero(&mut self) -> Option<i32> {
        // Escribe aquí: suma n − 1 pasos: los desplazamientos
        todo!("escribe esta función")
    }

    fn pasos(&self) -> u64 {
        self.pasos
    }
}

struct Nodo {
    valor: i32,
    siguiente: Option<usize>,
}

#[derive(Default)]
pub struct EnLista {
    nodos: Vec<Nodo>,
    cabeza: Option<usize>,
    ultimo: Option<usize>,
    pasos: u64,
}

impl Secuencia for EnLista {
    fn agregar(&mut self, v: i32) {
        // Escribe aquí: crea el nodo y engánchalo tras el último
        todo!("escribe esta función")
    }

    fn leer(&mut self, i: usize) -> Option<i32> {
        // Escribe aquí: salta i veces desde la cabeza; suma i pasos si existe
        todo!("escribe esta función")
    }

    fn quitar_primero(&mut self) -> Option<i32> {
        // Escribe aquí: mueve la cabeza al segundo; suma 1 paso
        todo!("escribe esta función")
    }

    fn pasos(&self) -> u64 {
        self.pasos
    }
}
