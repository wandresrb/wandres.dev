use std::sync::Mutex;

fn main() {
    let m = Mutex::new(0);
    {
        let mut guard = m.lock().unwrap(); // adquiere el lock
        *guard += 1;
    } // el guard sale de scope aquí: el lock se suelta, garantizado
    println!("{:?}", m.lock().unwrap());
}
