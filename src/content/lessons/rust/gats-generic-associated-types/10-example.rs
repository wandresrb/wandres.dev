trait Prestador {
    type Ref<'a> where Self: 'a;   // Self debe durar tanto como el prestamo
    fn primera(&self) -> Self::Ref<'_>;
}
