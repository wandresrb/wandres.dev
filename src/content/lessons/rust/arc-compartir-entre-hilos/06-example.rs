use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let contador = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..10 {
        let c = Arc::clone(&contador);
        handles.push(thread::spawn(move || {
            let mut n = c.lock().unwrap();   // adquiere el candado
            *n += 1;                         // mutacion exclusiva garantizada
        })); // al salir n, el candado se libera
    }
    for h in handles {
        h.join().unwrap();
    }
    println!("total = {}", *contador.lock().unwrap());  // 10
}
