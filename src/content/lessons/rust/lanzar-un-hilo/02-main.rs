use std::thread;

fn main() {
    let hilo = thread::spawn(|| {
        for i in 1..=3 {
            println!("  otro hilo: {i}");
        }
    });
    for i in 1..=3 {
        println!("main: {i}");
    }
    hilo.join().unwrap();
}
