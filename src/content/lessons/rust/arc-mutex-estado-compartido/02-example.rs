use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let contador = Arc::new(Mutex::new(0u64));
    let mut tareas = Vec::new();

    for _ in 0..10 {
        let contador = Arc::clone(&contador);   // nueva manija, mismo dato
        tareas.push(thread::spawn(move || {     // move: la clausura toma su Arc
            for _ in 0..1000 {
                let mut n = contador.lock().unwrap();
                *n += 1;
            }                                    // el guard se libera en cada vuelta
        }));
    }

    for t in tareas {
        t.join().unwrap();                       // esperamos a que todos terminen
    }

    println!("total = {}", *contador.lock().unwrap());   // 10000, garantizado
}
