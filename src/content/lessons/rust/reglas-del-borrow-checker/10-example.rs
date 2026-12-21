use std::thread;

fn main() {
    let datos = vec![1, 2, 3];

    thread::scope(|s| {
        s.spawn(|| println!("hilo A lee: {}", datos.len())); // &datos
        s.spawn(|| println!("hilo B lee: {}", datos.len())); // &datos
    }); // ambos hilos solo comparten LECTURA: sin data race, y compila
}
