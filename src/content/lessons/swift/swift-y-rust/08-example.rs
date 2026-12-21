use std::rc::Rc;
use std::cell::RefCell;

// Propiedad compartida y mutacion: ARC manual, con coste explicito
let compartido = Rc::new(RefCell::new(vec![1, 2, 3]));
let otro = Rc::clone(&compartido);          // cuenta = 2
otro.borrow_mut().push(4);                  // comprobacion en ejecucion
