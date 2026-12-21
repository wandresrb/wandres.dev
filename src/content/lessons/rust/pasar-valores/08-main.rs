use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    for id in 1..=2 {
        let tx = tx.clone();
        thread::spawn(move || {
            for n in 1..=3 {
                tx.send(id * 10 + n).unwrap();
            }
        });
    }
    let mut total = 0;
    for n in rx {
        println!("recibí {n}");
        total += n;
    }
    println!("total: {total}");
}
