struct Registros {
    base: *mut u8,
}

impl Registros {
    fn new(fis: usize, len: usize) -> Result<Self> {
        // SAFETY: fis/len describen una region MMIO valida del dispositivo.
        let base = unsafe { bindings::ioremap(fis as _, len) };
        if base.is_null() {
            return Err(ENOMEM);
        }
        Ok(Registros { base: base.cast() })
    }
}

impl Drop for Registros {
    fn drop(&mut self) {
        // SAFETY: base proviene de un ioremap con exito en new.
        unsafe { bindings::iounmap(self.base.cast()) };
    }
}
