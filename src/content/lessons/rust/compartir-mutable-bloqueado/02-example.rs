use std::thread;

fn main() {
    let mut contador = 0;                       // i32 es Copy

    let h1 = thread::spawn(move || contador + 1);   // copia contador dentro
    let h2 = thread::spawn(move || contador + 10);  // otra copia, independiente

    println!("suman: {}", h1.join().unwrap() + h2.join().unwrap());
    println!("el original sigue en {contador}");    // 0: nadie lo compartio
}
