use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let a = Arc::new(Mutex::new(0));
    let b = Arc::new(Mutex::new(0));

    let (a1, b1) = (Arc::clone(&a), Arc::clone(&b));
    let h1 = thread::spawn(move || {
        let _ga = a1.lock().unwrap();     // toma A
        let _gb = b1.lock().unwrap();     // luego espera B  -> se queda esperando
    });

    let (a2, b2) = (Arc::clone(&a), Arc::clone(&b));
    let h2 = thread::spawn(move || {
        let _gb = b2.lock().unwrap();     // toma B
        let _ga = a2.lock().unwrap();     // luego espera A  -> cierra el ciclo
    });

    h1.join().unwrap();
    h2.join().unwrap();
}
