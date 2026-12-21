use std::thread;

fn main() {
    let datos = vec![1, 2, 3];

    let h1 = thread::spawn(move || datos.len());
    // let h2 = thread::spawn(move || datos.len());  // ERROR: use of moved value
    println!("{}", h1.join().unwrap());
}
