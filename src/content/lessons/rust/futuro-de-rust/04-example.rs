// Nativo desde Rust 1.75: async fn en un trait, sin Box, coste cero en estatico
trait Origen {
    async fn cargar(&self) -> Vec<u8>;
}

struct Disco;

impl Origen for Disco {
    async fn cargar(&self) -> Vec<u8> {
        // leer de forma asincrona y devolver los bytes
        Vec::new()
    }
}
