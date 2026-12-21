use std::sync::Arc;
use std::thread;

fn main() {
    let visitas = Arc::new(0);
    let mut hilos = Vec::new();
    for _ in 0..4 {
        let visitas = Arc::clone(&visitas);
        hilos.push(thread::spawn(move || {
            for _ in 0..100_000 {
                *visitas += 1;
            }
        }));
    }
    for h in hilos {
        h.join().unwrap();
    }
    println!("visitas: {visitas}");
}
