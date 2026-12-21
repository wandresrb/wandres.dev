use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for n in [3, 1, 4] {
            tx.send(n).unwrap();
        }
    });
    for n in rx {
        println!("recibí {n}");
    }
    println!("se acabó");
}
