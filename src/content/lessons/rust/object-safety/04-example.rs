// La firma de Clone es, en esencia:
trait Clone {
    fn clone(&self) -> Self;   // devuelve Self por valor
}

// Por eso esto NO compila:
// let cosas: Vec<Box<dyn Clone>> = vec![];  // Clone no es dyn compatible
