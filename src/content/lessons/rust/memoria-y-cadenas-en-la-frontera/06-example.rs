pub struct Recurso {
    ptr: *mut Ffi,   // puntero crudo de una biblioteca C
}

impl Drop for Recurso {
    fn drop(&mut self) {
        // se ejecuta una sola vez, al salir de ambito: RAII sobre el recurso C
        unsafe { ffi_liberar(self.ptr) }
    }
}
