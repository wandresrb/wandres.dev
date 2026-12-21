use std::sync::{Arc, Mutex};
use std::thread;
use std::collections::HashMap;

fn main() {
    let cuentas: Arc<Mutex<HashMap<String, u64>>> =
        Arc::new(Mutex::new(HashMap::new()));

    let mut tareas = Vec::new();
    for _ in 0..4 {
        let cuentas = Arc::clone(&cuentas);
        tareas.push(thread::spawn(move || {
            let mut mapa = cuentas.lock().unwrap();
            *mapa.entry(String::from("ana")).or_insert(0) += 1;
        }));                                    // el guard se libera aqui
    }
    for t in tareas { t.join().unwrap(); }

    println!("{:?}", *cuentas.lock().unwrap());  // {"ana": 4}
}
