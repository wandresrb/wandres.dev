use std::thread;

fn main() {
    let datos = vec![10, 20, 30];

    let handle = thread::spawn(|| {
        println!("{datos:?}");   // ERROR: presta &datos, que no es 'static
    });

    handle.join().unwrap();
}
