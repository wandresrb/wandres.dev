use std::sync::{Arc, RwLock};
use std::thread;

fn main() {
    let config = Arc::new(RwLock::new(String::from("v1")));

    let mut lectores = Vec::new();
    for id in 0..4 {
        let config = Arc::clone(&config);
        lectores.push(thread::spawn(move || {
            let actual = config.read().unwrap();     // guard COMPARTIDO
            println!("lector {id} ve {}", *actual);
        }));                                          // varios pueden coexistir
    }

    {
        let mut w = config.write().unwrap();          // guard EXCLUSIVO
        *w = String::from("v2");                      // espera a que no quede ningun lector
    }

    for l in lectores {
        l.join().unwrap();
    }
}
