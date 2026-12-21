use std::thread;

fn main() {
    let datos = vec![1, 2, 3];

    let handle = thread::spawn(move || {
        // El hilo posee datos; no hay referencia al marco de main.
        let suma: i32 = datos.iter().sum();
        println!("suma en el hilo: {suma}");
    });

    handle.join().unwrap();
}
