// concepto: subir-y-bajar
// error: construir-sin-bajar-hasta-el-fondo

pub struct Heap {
    datos: Vec<i32>,
}

impl Heap {
    pub fn new() -> Self {
        Self { datos: Vec::new() }
    }

    pub fn from_values(a: &[i32]) -> Self {
        let mut h = Self { datos: a.to_vec() };
        for i in (0..h.datos.len() / 2).rev() {
            h.bajar_un_nivel(i);
        }
        h
    }

    pub fn as_slice(&self) -> &[i32] {
        &self.datos
    }

    pub fn push(&mut self, v: i32) {
        self.datos.push(v);
        self.subir(self.datos.len() - 1);
    }

    pub fn pop(&mut self) -> Option<i32> {
        if self.datos.is_empty() {
            return None;
        }
        let menor = self.datos.swap_remove(0);
        self.bajar(0);
        Some(menor)
    }

    pub fn len(&self) -> usize {
        self.datos.len()
    }

    pub fn is_empty(&self) -> bool {
        self.datos.is_empty()
    }

    fn subir(&mut self, mut i: usize) {
        while i > 0 {
            let padre = (i - 1) / 2;
            if self.datos[padre] <= self.datos[i] {
                return;
            }
            self.datos.swap(padre, i);
            i = padre;
        }
    }

    fn bajar_un_nivel(&mut self, i: usize) {
        let n = self.datos.len();
        let (izq, der) = (2 * i + 1, 2 * i + 2);
        let mut menor = i;
        if izq < n && self.datos[izq] < self.datos[menor] {
            menor = izq;
        }
        if der < n && self.datos[der] < self.datos[menor] {
            menor = der;
        }
        self.datos.swap(i, menor);
    }

    fn bajar(&mut self, mut i: usize) {
        let n = self.datos.len();
        loop {
            let (izq, der) = (2 * i + 1, 2 * i + 2);
            let mut menor = i;
            if izq < n && self.datos[izq] < self.datos[menor] {
                menor = izq;
            }
            if der < n && self.datos[der] < self.datos[menor] {
                menor = der;
            }
            if menor == i {
                return;
            }
            self.datos.swap(i, menor);
            i = menor;
        }
    }
}

impl Default for Heap {
    fn default() -> Self {
        Self::new()
    }
}
