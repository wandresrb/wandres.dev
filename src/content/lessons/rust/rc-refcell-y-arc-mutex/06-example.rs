use std::sync::{Arc, Mutex};
use std::thread;

let contador = Arc::new(Mutex::new(0));
let mut manos = vec![];

for _ in 0..4 {
    let c = Arc::clone(&contador);
    manos.push(thread::spawn(move || {
        let mut n = c.lock().unwrap();   // adquiere el cerrojo; se suelta al salir
        *n += 1;
    }));
}
for h in manos { h.join().unwrap(); }
assert_eq!(*contador.lock().unwrap(), 4);
