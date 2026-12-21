use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let visitas = Arc::new(Mutex::new(0));
    let mut hilos = Vec::new();
    for _ in 0..4 {
        let visitas = Arc::clone(&visitas);
        hilos.push(thread::spawn(move || {
            for _ in 0..100_000 {
                let actual = *visitas.lock().unwrap();
                *visitas.lock().unwrap() = actual + 1;
            }
        }));
    }
    for h in hilos {
        h.join().unwrap();
    }
    println!("visitas: {}", visitas.lock().unwrap());
}
