pub struct Bolsa {
    ptr: *mut u8,
    len: usize,
}

impl Bolsa {
    pub fn obtener(&self, i: usize) -> u8 {
        assert!(i < self.len);              // este assert es lo que la hace SOLIDA
        // SAFETY: i < len garantiza que ptr.add(i) cae dentro del bloque vivo.
        unsafe { *self.ptr.add(i) }
    }
}
