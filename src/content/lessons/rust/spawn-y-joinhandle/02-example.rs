use std::thread;

fn main() {
    let hijo = thread::spawn(|| {
        for i in 1..=3 {
            println!("hilo hijo: {i}");
        }
    });

    for i in 1..=3 {
        println!("hilo principal: {i}");
    }

    hijo.join().unwrap();   // sin esto, main podria acabar antes que el hijo
}
