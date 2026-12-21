impl<T> Pila<T> {
    pub fn push(&mut self, v: T) -> Result<(), T> {
        if self.len == self.datos.len() {
            return Err(v); // preserva la invariante rechazando el desbordamiento
        }
        self.datos[self.len].write(v);
        self.len += 1; // solo tras escribir: len nunca cuenta un hueco sin inicializar
        Ok(())
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.len == 0 {
            return None;
        }
        self.len -= 1; // primero: el elemento deja de estar "vivo" para la invariante
        // SAFETY: datos[len] estaba inicializado y ya nadie mas lo leera
        Some(unsafe { self.datos[self.len].assume_init_read() })
    }
}
