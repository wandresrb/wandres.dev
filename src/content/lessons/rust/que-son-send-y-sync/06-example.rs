use std::rc::Rc;
use std::thread;

fn main() {
    let n = 5;                                    // i32 es Send
    thread::spawn(move || println!("{}", n + 1)); // OK: cruza la aduana

    let cuenta = Rc::new(5);                       // Rc<i32> no es Send
    thread::spawn(move || {                        // ERROR E0277 aqui
        println!("{cuenta}");
    });
}
