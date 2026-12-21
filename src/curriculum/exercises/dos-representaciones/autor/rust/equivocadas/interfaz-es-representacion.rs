// concepto: interfaz-y-representacion
// error: interfaz-es-representacion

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
        self.valores.push(v);
    }

    fn leer(&mut self, i: usize) -> Option<i32> {
        let v = self.valores.get(i).copied()?;
        self.pasos += 1;
        Some(v)
    }

    fn quitar_primero(&mut self) -> Option<i32> {
        if self.valores.is_empty() {
            return None;
        }
        self.pasos += self.valores.len() as u64 - 1;
        Some(self.valores.remove(0))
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
        let nuevo = self.nodos.len();
        self.nodos.push(Nodo { valor: v, siguiente: None });
        match self.ultimo {
            Some(u) => self.nodos[u].siguiente = Some(nuevo),
            None => self.cabeza = Some(nuevo),
        }
        self.ultimo = Some(nuevo);
    }

    fn leer(&mut self, i: usize) -> Option<i32> {
        let mut actual = self.cabeza?;
        for _ in 0..i {
            actual = self.nodos[actual].siguiente?;
        }
        self.pasos += 1;
        Some(self.nodos[actual].valor)
    }

    fn quitar_primero(&mut self) -> Option<i32> {
        let primero = self.cabeza?;
        self.cabeza = self.nodos[primero].siguiente;
        if self.cabeza.is_none() {
            self.ultimo = None;
        }
        self.pasos += 1;
        Some(self.nodos[primero].valor)
    }

    fn pasos(&self) -> u64 {
        self.pasos
    }
}
