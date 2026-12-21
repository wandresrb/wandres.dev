use std::thread;

fn main() {
    let handle = thread::spawn(|| {
        let mut suma = 0u64;
        for i in 1..=1_000 { suma += i; }
        suma                         // este valor viajara al que haga join
    });

    let total: u64 = handle.join().unwrap();
    println!("el hilo calculo {total}");
}
