use std::cell::RefCell;

let c = RefCell::new(0);

let a = c.borrow();
let b = c.borrow();          // OK: dos lectores conviven
println!("{} {}", *a, *b);

// let m = c.borrow_mut();   // PANIC: already borrowed
//                           // hay lectores vivos; no se puede prestar mutable
