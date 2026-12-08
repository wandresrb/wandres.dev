// concepto: rust-box-y-rc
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
        Contador {
            cuenta: Rc::new(RefCell::new(*self.cuenta.borrow())),
        }
    }

    pub fn sumar(&self, n: u32) {
        *self.cuenta.borrow_mut() += n;
    }

    pub fn valor(&self) -> u32 {
        *self.cuenta.borrow()
    }

    pub fn sumar_de(&self, otro: &Contador) {
        let n = otro.valor();
        self.sumar(n);
    }
}
