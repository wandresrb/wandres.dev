struct Articulo { titulo: String, cuerpo: String }
struct Tweet { autor: String, texto: String }

impl Resumible for Articulo {
    fn resumen(&self) -> String {
        format!("{} ({} caracteres)", self.titulo, self.cuerpo.len())
    }
}

impl Resumible for Tweet {
    fn resumen(&self) -> String {
        format!("@{}: {}", self.autor, self.texto)
    }
}
