use std::thread;

fn main() {
    let numeros: Vec<i64> = (1..=10).collect();
    let izquierda = thread::spawn(|| {
        let mitad = numeros.len() / 2;
        numeros[..mitad].iter().sum::<i64>()
    });
    let mitad = numeros.len() / 2;
    let derecha: i64 = numeros[mitad..].iter().sum();
    let total = izquierda.join().unwrap() + derecha;
    println!("total: {total}");
}
