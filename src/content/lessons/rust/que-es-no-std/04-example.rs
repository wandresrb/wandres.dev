use core::fmt::{self, Write};

/// Un escritor sin heap: formatea dentro de un buffer fijo.
struct BufferFijo<'a> {
    datos: &'a mut [u8],
    usado: usize,
}

impl Write for BufferFijo<'_> {
    fn write_str(&mut self, s: &str) -> fmt::Result {
        let libre = &mut self.datos[self.usado..];
        let bytes = s.as_bytes();
        if bytes.len() > libre.len() {
            return Err(fmt::Error);          // no cabe: fallo sin asignar
        }
        libre[..bytes.len()].copy_from_slice(bytes);
        self.usado += bytes.len();
        Ok(())
    }
}
