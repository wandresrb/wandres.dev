trait Contenedor {
    type Elemento;                                   // hueco de tipo, sin resolver
    fn primero(&self) -> Option<&Self::Elemento>;
    fn longitud(&self) -> usize;
}

struct Pila<T> { datos: Vec<T> }

impl<T> Contenedor for Pila<T> {
    type Elemento = T;                               // se rellena aqui, una sola vez
    fn primero(&self) -> Option<&Self::Elemento> { self.datos.first() }
    fn longitud(&self) -> usize { self.datos.len() }
}
