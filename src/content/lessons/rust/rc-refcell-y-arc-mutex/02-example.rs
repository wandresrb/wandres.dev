use std::cell::RefCell;
use std::rc::Rc;

let compartido = Rc::new(RefCell::new(vec![1, 2, 3]));

let otro = Rc::clone(&compartido);      // segundo dueno del MISMO RefCell
otro.borrow_mut().push(4);              // muta a traves de una de las manos

assert_eq!(*compartido.borrow(), vec![1, 2, 3, 4]);   // la otra mano lo ve
assert_eq!(Rc::strong_count(&compartido), 2);
