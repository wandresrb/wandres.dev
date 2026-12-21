trait Constructor {
    fn nueva() -> Self;              // no recibe self...
    fn combinar(&self, otro: Self);  // ...y toma Self por valor
}

// Esto NO compila: Constructor no es dyn compatible.
// let x: Box<dyn Constructor> = /* ... */;
