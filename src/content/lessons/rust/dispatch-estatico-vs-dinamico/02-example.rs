trait Resumir {
    fn resumen(&self) -> String;
}

struct Articulo { titulo: String }
struct Tuit { autor: String }

impl Resumir for Articulo {
    fn resumen(&self) -> String { format!("Articulo: {}", self.titulo) }
}
impl Resumir for Tuit {
    fn resumen(&self) -> String { format!("@{}", self.autor) }
}
