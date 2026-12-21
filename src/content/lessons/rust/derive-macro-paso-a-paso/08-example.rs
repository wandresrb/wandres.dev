#[derive(Getters)]
struct Caja<T> {
    valor: T,
}

// La macro genera, gracias a split_for_impl:
// impl<T> Caja<T> {
//     pub fn valor(&self) -> &T { &self.valor }
// }
