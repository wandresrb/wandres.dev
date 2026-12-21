#[derive(Debug, Clone)]      // dos capacidades derivadas
struct Producto { nombre: String, precio: f64 }

impl Resumible for Producto { // una tercera, manual, en su propio bloque
    fn resumen(&self) -> String {
        format!("{} a {:.2}", self.nombre, self.precio)
    }
}
