use std::cell::RefCell;

// Patron que el borrow checker estatico rechazaria, y RefCell permite:
fn observar(datos: &RefCell<Vec<i32>>) {
    if datos.borrow().is_empty() {       // lector efimero, ya soltado
        datos.borrow_mut().push(0);      // ahora el escritor, sin solaparse
    }
}
