use std::cell::RefCell;
use std::sync::Arc;
use std::thread;

fn main() {
    let cuenta = Arc::new(RefCell::new(0));
    let otra = Arc::clone(&cuenta);
    let h = thread::spawn(move || *otra.borrow_mut() += 1);
    *cuenta.borrow_mut() += 1;
    h.join().unwrap();
    println!("cuenta: {}", cuenta.borrow());
}
