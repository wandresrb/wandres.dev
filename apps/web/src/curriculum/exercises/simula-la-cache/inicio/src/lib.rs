//! Una caché de líneas de 64 bytes con expulsión de la menos reciente.

const LINEA: u64 = 64;

#[derive(Default)]
pub struct Cache {
    capacidad: usize,
    lineas: Vec<u64>,
    fallos: u64,
}

impl Cache {
    pub fn nueva(capacidad: usize) -> Self {
        Self { capacidad, ..Self::default() }
    }

    /// true si acierta.
    pub fn leer(&mut self, direccion: u64) -> bool {
        // Escribe aquí: busca la línea; en un fallo, expulsa la menos reciente
        todo!("escribe esta función")
    }

    pub fn fallos(&self) -> u64 {
        self.fallos
    }
}
