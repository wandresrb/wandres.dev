use std::cell::RefCell;
use std::thread;

fn main() {
    let celda = RefCell::new(0);
    thread::scope(|s| {
        s.spawn(|| *celda.borrow_mut() += 1);
        s.spawn(|| *celda.borrow_mut() += 1); // ERROR
    });
}
