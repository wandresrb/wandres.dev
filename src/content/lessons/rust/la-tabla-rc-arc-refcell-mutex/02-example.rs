use std::sync::Arc;
use std::thread;

fn main() {
    let compartido = Arc::new(vec![1, 2, 3]);
    let mut handles = vec![];
    for i in 0..3 {
        let clon = Arc::clone(&compartido); // +1 atomico
        handles.push(thread::spawn(move || {
            println!("hilo {i}: {}", clon[i]);
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
}
