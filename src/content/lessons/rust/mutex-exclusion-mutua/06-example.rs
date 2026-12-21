use std::sync::{Arc, Mutex};
use std::thread;

let datos = Arc::new(Mutex::new(vec![1, 2, 3]));

let d = Arc::clone(&datos);
let _ = thread::spawn(move || {
    let mut v = d.lock().unwrap();
    v.push(4);
    panic!("fallo con el lock tomado");   // envenena el Mutex al desenrollar
}).join();

match datos.lock() {
    Ok(v) => println!("intacto: {v:?}"),
    Err(envenenado) => {
        let v = envenenado.into_inner();  // reclamamos el dato, asumiendo el riesgo
        println!("recuperado tras panico: {v:?}");
    }
}
