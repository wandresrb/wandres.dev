use std::thread;
use std::sync::Arc;

fn main() {
    let datos = Arc::new(vec![1, 2, 3]);
    let copia = Arc::clone(&datos);
    thread::spawn(move || {                 // `move`: el closure posee `copia`
        println!("{:?}", copia);            // Arc<Vec<_>>: 'static, sin préstamos cortos
    });
}
