use std::cell::RefCell;

struct Informe {
    fuente: String,
    render: RefCell<Option<String>>,
}

impl Informe {
    fn texto(&self) -> String {                       // &self, y cachea dentro
        if self.render.borrow().is_none() {           // lector efimero, ya soltado
            let caro = format!("== {} ==", self.fuente);
            *self.render.borrow_mut() = Some(caro);    // escritor, sin lector vivo
        }
        self.render.borrow().clone().unwrap()
    }
}
