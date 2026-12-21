use std::sync::Arc;
use std::thread;

fn main() {
    let numeros: Arc<Vec<i64>> = Arc::new((1..=10).collect());
    let copia = Arc::clone(&numeros);
    let h = thread::spawn(move || copia.iter().sum::<i64>());
    println!("total: {}", h.join().unwrap());
    println!("dueños: {}", Arc::strong_count(&numeros));
}
