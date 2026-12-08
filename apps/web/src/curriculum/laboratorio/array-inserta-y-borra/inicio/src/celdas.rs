//! La memoria del arreglo: un bloque de celdas de tamaño fijo. Este archivo es fijo.
//!
//! Solo se accede por `leer` y `escribir`. Si la traza está encendida, cada acceso se anuncia por
//! stderr para que la app lo dibuje; la salida estándar nunca lleva traza.

pub struct Celdas {
    bloque: Box<[i32]>,
    traza: bool,
}

impl Celdas {
    pub fn nuevo(capacidad: usize) -> Self {
        Self { bloque: vec![0; capacidad].into_boxed_slice(), traza: false }
    }

    pub fn capacidad(&self) -> usize {
        self.bloque.len()
    }

    #[inline]
    pub fn leer(&self, i: usize) -> i32 {
        if i >= self.bloque.len() {
            if self.traza {
                eprintln!("@fuera leer {i}");
            }
            panic!("leíste la celda {i}, pero la capacidad es {}", self.bloque.len());
        }
        let v = self.bloque[i];
        if self.traza {
            eprintln!("@leer {i} {v}");
        }
        v
    }

    #[inline]
    pub fn escribir(&mut self, i: usize, v: i32) {
        if i >= self.bloque.len() {
            if self.traza {
                eprintln!("@fuera escribir {i} {v}");
            }
            panic!("escribiste en la celda {i}, pero la capacidad es {}", self.bloque.len());
        }
        if self.traza {
            eprintln!("@escribir {i} {v}");
        }
        self.bloque[i] = v;
    }

    /// Copia los valores a las primeras celdas sin traza. Es la carga inicial, no un acceso del alumno.
    pub fn cargar(&mut self, valores: &[i32]) {
        assert!(valores.len() <= self.bloque.len(), "hay más valores que celdas");
        self.bloque[..valores.len()].copy_from_slice(valores);
    }

    pub fn poner_traza(&mut self, encendida: bool) {
        self.traza = encendida;
    }
}
