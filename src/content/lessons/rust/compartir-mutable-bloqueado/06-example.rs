use std::rc::Rc;
use std::thread;

fn main() {
    let compartido = Rc::new(vec![1, 2, 3]);
    let clon = Rc::clone(&compartido);

    let h = thread::spawn(move || {
        println!("{clon:?}");   // ERROR: `Rc<Vec<i32>>` cannot be sent between threads
    });
    h.join().unwrap();
}
