pub struct Almacen {
    ptr: NonNull<Contexto>,
}

impl Almacen {
    pub fn new() -> Option<Almacen> {
        // SAFETY: ctx_new no tiene precondiciones; devuelve null si falla
        let bruto = unsafe { ctx_new() };
        // NonNull::new convierte el nulo en None: el error C se vuelve un Option
        NonNull::new(bruto).map(|ptr| Almacen { ptr })
    }

    pub fn insertar(&mut self, clave: u32, valor: u32) -> bool {
        // SAFETY: ptr viene de ctx_new y sigue vivo (Drop no ha corrido);
        // &mut self da el acceso exclusivo que la API C presupone
        unsafe { ctx_put(self.ptr.as_ptr(), clave, valor) == 0 }
    }

    pub fn obtener(&self, clave: u32) -> Option<u32> {
        let mut salida = 0u32;
        // SAFETY: ptr valido; &raw mut salida apunta a un u32 escribible
        let codigo = unsafe { ctx_get(self.ptr.as_ptr(), clave, &raw mut salida) };
        (codigo == 0).then_some(salida)
    }
}

impl Drop for Almacen {
    fn drop(&mut self) {
        // SAFETY: ptr viene de ctx_new y no se libero antes; se libera una sola vez
        unsafe { ctx_free(self.ptr.as_ptr()); }
    }
}
