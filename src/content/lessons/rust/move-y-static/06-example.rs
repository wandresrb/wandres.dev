use std::thread;

fn main() {
    let datos = vec![10, 20, 30];

    let handle = thread::spawn(move || {
        // El hilo POSEE datos; no hay referencia a la pila de main.
        let suma: i32 = datos.iter().sum();
        println!("suma en el hilo: {suma}");
        suma
    });

    // datos ya no es accesible aqui: se movio al hilo.
    let total = handle.join().unwrap();
    println!("total recibido: {total}");
}
