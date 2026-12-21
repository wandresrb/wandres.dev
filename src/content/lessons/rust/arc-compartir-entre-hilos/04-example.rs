use std::sync::Arc;
use std::thread;

fn main() {
    let dato = Arc::new(vec![1, 2, 3]);
    let mut handles = vec![];
    for i in 0..3 {
        let d = Arc::clone(&dato);          // cada hilo recibe su participacion
        handles.push(thread::spawn(move || {
            println!("hilo {i} ve {d:?}");
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
} // el ultimo hilo en terminar lleva la cuenta a 0 y libera el Vec
