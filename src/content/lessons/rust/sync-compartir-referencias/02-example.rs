use std::thread;

fn main() {
    let tabla = vec![10, 20, 30]; // Vec<i32> es Sync
    thread::scope(|s| {
        s.spawn(|| println!("primero: {}", tabla[0]));
        s.spawn(|| println!("ultimo: {}", tabla[2]));
    }); // ambos hilos comparten &tabla; el scope garantiza que terminan aqui
}
