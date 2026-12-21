trait Prestador {
    type Prestado<'a> where Self: 'a;   // tipo asociado con parametro (GAT)
    fn prestar<'a>(&'a self) -> Self::Prestado<'a>;
}
