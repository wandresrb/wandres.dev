use std::fmt;

struct Credencial {
    usuario: String,
    token: String,
}

impl fmt::Debug for Credencial {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Credencial")
            .field("usuario", &self.usuario)
            .field("token", &"[REDACTADO]")
            .finish()
    }
}
