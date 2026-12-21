trait Resumible { fn resumen(&self) -> String; }

impl Resumible for String {   // trait propio, tipo ajeno: OK
    fn resumen(&self) -> String {
        format!("cadena de {} bytes", self.len())
    }
}
