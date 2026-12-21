use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..4 {
        let t = Arc::clone(&total);   // comparte la propiedad entre hilos
        handles.push(thread::spawn(move || {
            *t.lock().unwrap() += 1;  // muta en exclusiva bajo candado
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
    println!("total = {}", *total.lock().unwrap()); // 4
}
