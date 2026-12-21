use std::mem;

struct Procesador { pendientes: Vec<String> }

impl Procesador {
    // Saca el Vec entero moviendo, sin clonar ni una cadena.
    fn drenar(&mut self) -> Vec<String> {
        mem::take(&mut self.pendientes)   // deja un Vec vacio en su lugar
    }
}
