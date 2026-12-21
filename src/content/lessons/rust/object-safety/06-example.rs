trait Serializar {
    fn escribir<W: std::io::Write>(&self, dst: &mut W); // metodo generico
}

// NO compila como trait object: escribir<W> no tiene una unica direccion.
// let s: Box<dyn Serializar> = /* ... */;
