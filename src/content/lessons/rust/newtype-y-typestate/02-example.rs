pub struct NoVacio<T>(Vec<T>); // invariante: el Vec nunca esta vacio

impl<T> NoVacio<T> {
    pub fn new(v: Vec<T>) -> Option<NoVacio<T>> {
        if v.is_empty() {
            None // la unica puerta rechaza lo invalido
        } else {
            Some(NoVacio(v))
        }
    }

    // Gracias a la invariante, esto NO devuelve Option: siempre hay un primero
    pub fn primero(&self) -> &T {
        // SAFETY: la invariante del tipo garantiza al menos un elemento
        unsafe { self.0.get_unchecked(0) }
    }
}
