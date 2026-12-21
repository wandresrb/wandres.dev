use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let saldo = Arc::new(Mutex::new(100));
    let otro = Arc::clone(&saldo);
    let h = thread::spawn(move || {
        let mut s = otro.lock().unwrap();
        *s -= 30;
        panic!("se cortó la transferencia");
    });
    println!("el hilo terminó bien: {}", h.join().is_ok());
    match saldo.lock() {
        Ok(s) => println!("saldo: {s}"),
        Err(e) => println!("envenenado; adentro quedó {}", e.into_inner()),
    }
}
