pub trait Almacen: Send + Sync {
    fn leer(&self, cuenta: &str) -> Result<Option<String>, ErrorAlmacen>;
    fn guardar(&self, cuenta: &str, secreto: &str) -> Result<(), ErrorAlmacen>;
    fn borrar(&self, cuenta: &str) -> Result<(), ErrorAlmacen>;
    fn disponible(&self) -> bool;
}

// y el error enumera las causas del nivel 38.1, no las de cada plataforma
pub enum ErrorAlmacen { NoExiste, Denegado, NoDescifra, SinServicio, DemasiadoGrande, Otro(String) }
