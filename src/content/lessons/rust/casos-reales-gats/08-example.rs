// Lo que el compilador genera, conceptualmente, a partir del async fn:
trait Cliente {
    fn pedir(&self, url: &str) -> impl Future<Output = String>;   // paso 1: RPITIT
}

// Y ese impl Trait en retorno es, por debajo, un GAT anonimo:
trait ClienteDesazucarado {
    type Pedir<'a>: Future<Output = String> where Self: 'a;       // paso 2: GAT
    fn pedir<'a>(&'a self, url: &'a str) -> Self::Pedir<'a>;
}
