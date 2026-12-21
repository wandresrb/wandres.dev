// Un GAT: el tipo asociado Item es a su vez generico sobre un lifetime
trait Prestador {
    type Item<'a> where Self: 'a;
    fn siguiente<'a>(&'a mut self) -> Option<Self::Item<'a>>;
}
