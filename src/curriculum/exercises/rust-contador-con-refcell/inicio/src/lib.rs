use std::cell::RefCell;
use std::rc::Rc;

pub struct Contador {
    cuenta: Rc<RefCell<u32>>,
}

impl Contador {
    pub fn nuevo() -> Contador {
        Contador {
            cuenta: Rc::new(RefCell::new(0)),
        }
    }

    pub fn compartir(&self) -> Contador {
        todo!()
    }

    pub fn sumar(&self, n: u32) {
        let _ = n;
        todo!()
    }

    pub fn valor(&self) -> u32 {
        todo!()
    }

    pub fn sumar_de(&self, otro: &Contador) {
        let _ = otro;
        todo!()
    }
}
