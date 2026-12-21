use std::rc::Rc;
use std::thread;

fn main() {
    let compartido = Rc::new(42);
    let clon = Rc::clone(&compartido);
    // ERROR E0277: `Rc<i32>` cannot be sent between threads safely
    thread::spawn(move || {
        println!("{clon}");
    });
}
