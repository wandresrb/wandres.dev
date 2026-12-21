use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let saludo = String::from("hola");
    thread::spawn(move || {
        tx.send(saludo).unwrap();
        println!("envié {saludo}");
    });
    println!("recibí {}", rx.recv().unwrap());
}
