use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel::<String>();

    for id in 0..3 {
        let tx = tx.clone();                    // un emisor mas para este hilo
        thread::spawn(move || {
            tx.send(format!("hola desde el hilo {id}")).unwrap();
        });
    }
    drop(tx);                                   // soltamos el emisor original

    for msg in rx {                             // itera hasta que el canal se cierra
        println!("recibido: {msg}");
    }
}
