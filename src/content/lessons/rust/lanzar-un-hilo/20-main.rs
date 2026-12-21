use std::thread;

fn main() {
    let numeros: Vec<i64> = (1..=10).collect();
    let (izquierda, derecha) = numeros.split_at(numeros.len() / 2);
    let total = thread::scope(|s| {
        let h1 = s.spawn(|| izquierda.iter().sum::<i64>());
        let h2 = s.spawn(|| derecha.iter().sum::<i64>());
        h1.join().unwrap() + h2.join().unwrap()
    });
    println!("total: {total}");
    println!("numeros sigue aquí: {} elementos", numeros.len());
}
