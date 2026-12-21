use std::thread;

fn main() {
    let datos = vec![1, 2, 3]; // Vec<i32> es Send
    let handle = thread::spawn(move || {
        // `datos` ha sido MOVIDO aqui; el hilo padre ya no lo posee
        println!("suma = {}", datos.iter().sum::<i32>());
    });
    handle.join().unwrap();
}
