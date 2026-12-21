// Conjunto ABIERTO de tipos, operaciones FIJAS: trait objects
trait Dibujable {
    fn dibujar(&self);
}

struct Boton;
struct Deslizador;
impl Dibujable for Boton { fn dibujar(&self) { /* ... */ } }
impl Dibujable for Deslizador { fn dibujar(&self) { /* ... */ } }

fn render(widgets: &[Box<dyn Dibujable>]) {
    for w in widgets {          // cualquiera implementa Dibujable, incluso en otra crate
        w.dibujar();
    }
}
