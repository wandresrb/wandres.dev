use std::sync::Mutex;
use std::thread;

fn main() {
    let contador = Mutex::new(0); // Mutex<i32> es Sync
    thread::scope(|s| {
        for _ in 0..4 {
            s.spawn(|| {
                let mut guard = contador.lock().unwrap();
                *guard += 1; // acceso exclusivo garantizado por el candado
            });
        }
    });
    println!("total = {}", contador.into_inner().unwrap());
}
