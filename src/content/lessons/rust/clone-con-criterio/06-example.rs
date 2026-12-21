use std::sync::Arc;
use std::thread;

fn main() {
    let compartido = Arc::new(vec![1, 2, 3]);
    let mut hilos = vec![];
    for id in 0..3 {
        let copia = Arc::clone(&compartido); // clon barato: cada hilo co-posee el mismo Vec
        hilos.push(thread::spawn(move || {
            println!("hilo {id} ve {copia:?}");
        }));
    }
    for h in hilos {
        h.join().unwrap();
    }
}
