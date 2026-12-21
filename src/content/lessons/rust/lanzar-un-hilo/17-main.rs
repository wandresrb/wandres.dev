use std::thread;

fn main() {
    let mut izquierda: Vec<i64> = (1..=10).collect();
    let derecha = izquierda.split_off(izquierda.len() / 2);
    let h1 = thread::spawn(move || izquierda.iter().sum::<i64>());
    let h2 = thread::spawn(move || derecha.iter().sum::<i64>());
    let total = h1.join().unwrap() + h2.join().unwrap();
    println!("total: {total}");
}
