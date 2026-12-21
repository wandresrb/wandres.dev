trait Dibuja { fn render(&self) -> String; }

// Estas dos anotaciones dicen cosas distintas sobre el tipo escondido:
fn _a(_x: Box<dyn Dibuja + 'static>) {}   // el tipo borrado no guarda prestamos efimeros
fn _b<'a>(_x: Box<dyn Dibuja + 'a>) {}     // el tipo borrado puede prestar, pero sobrevive a 'a
