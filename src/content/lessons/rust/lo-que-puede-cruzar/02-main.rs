use std::rc::Rc;
use std::thread;

fn main() {
    let numeros: Rc<Vec<i64>> = Rc::new((1..=10).collect());
    let copia = Rc::clone(&numeros);
    let h = thread::spawn(move || copia.iter().sum::<i64>());
    println!("total: {}", h.join().unwrap());
    println!("dueños: {}", Rc::strong_count(&numeros));
}
