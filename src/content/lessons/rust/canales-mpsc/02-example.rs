use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel::<String>();   // tx emisor, rx receptor

    thread::spawn(move || {
        let mensaje = String::from("resultado listo");
        tx.send(mensaje).unwrap();              // send MUEVE mensaje al canal
        // aqui 'mensaje' ya no existe: dejo de ser su dueno
    });

    let recibido = rx.recv().unwrap();          // bloquea hasta que llega uno
    println!("main recibio: {recibido}");
}
