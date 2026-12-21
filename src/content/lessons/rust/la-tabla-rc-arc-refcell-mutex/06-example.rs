use std::cell::RefCell;
use std::thread;

fn main() {
    let celda = RefCell::new(0);
    // Mover el RefCell entero a otro hilo: OK, RefCell es Send
    let h = thread::spawn(move || {
        *celda.borrow_mut() += 1; // un solo hilo lo posee: seguro
        celda.into_inner()
    });
    println!("{}", h.join().unwrap());
}
