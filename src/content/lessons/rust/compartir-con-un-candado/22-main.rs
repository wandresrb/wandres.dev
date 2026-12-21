use std::sync::Mutex;

fn sumar_en(destino: &Mutex<i64>, origen: &Mutex<i64>) {
    *destino.lock().unwrap() += *origen.lock().unwrap();
}

fn main() {
    let a = Mutex::new(3);
    let b = Mutex::new(4);
    sumar_en(&a, &b);
    println!("a vale {}", a.lock().unwrap());
    sumar_en(&a, &a);
    println!("a vale {}", a.lock().unwrap());
}
