use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let contador = Arc::new(Mutex::new(0u64));
    let mut handles = Vec::new();

    for _ in 0..4 {
        let c = Arc::clone(&contador);          // otro puntero al mismo Mutex
        handles.push(thread::spawn(move || {
            *c.lock().unwrap() += 1;            // el cerrojo serializa el acceso
        }));
    }
    for h in handles { h.join().unwrap(); }

    println!("total: {}", *contador.lock().unwrap());   // siempre 4, sin carrera
}
