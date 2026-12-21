use std::fmt::Display;

struct Punto<T> {
    x: T,
    y: T,
}

// Bloque incondicional: TODO Punto<T> tiene `nuevo`
impl<T> Punto<T> {
    fn nuevo(x: T, y: T) -> Self {
        Punto { x, y }
    }
}

// Bloque condicional: SOLO si T sabe imprimirse y compararse
impl<T: Display + PartialOrd> Punto<T> {
    fn mostrar_mayor(&self) {
        if self.x >= self.y {
            println!("la mayor coordenada es x = {}", self.x);
        } else {
            println!("la mayor coordenada es y = {}", self.y);
        }
    }
}
