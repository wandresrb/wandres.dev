struct Contexto(*mut ffi::Ctx);

impl Drop for Contexto {
    fn drop(&mut self) { unsafe { ffi::destruir(self.0) } }
}
