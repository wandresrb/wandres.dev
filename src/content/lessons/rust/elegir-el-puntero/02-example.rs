use std::rc::Rc;
use std::cell::RefCell;

fn main() {
    let compartido = Rc::new(RefCell::new(vec![1, 2, 3]));
    let otro = Rc::clone(&compartido);

    otro.borrow_mut().push(4);                 // muto a traves de un dueno
    println!("{:?}", compartido.borrow());      // [1, 2, 3, 4]: ambos lo ven
}
