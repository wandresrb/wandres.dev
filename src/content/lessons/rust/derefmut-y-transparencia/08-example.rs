use std::rc::Rc;
use std::cell::RefCell;

fn main() {
    let compartido = Rc::new(RefCell::new(5));
    *compartido.borrow_mut() += 1;         // RefMut SI implementa DerefMut
    assert_eq!(*compartido.borrow(), 6);
}
