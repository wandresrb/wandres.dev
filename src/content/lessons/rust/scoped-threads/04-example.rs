use std::thread;

fn main() {
    let datos = vec![1, 2, 3, 4, 5];
    let objetivo = 3;

    thread::scope(|s| {
        s.spawn(|| {
            let suma: i32 = datos.iter().sum();       // presta &datos
            println!("suma: {suma}");
        });
        s.spawn(|| {
            let hay = datos.contains(&objetivo);      // presta &datos y &objetivo
            println!("contiene {objetivo}: {hay}");
        });
    }); // <- aqui se hace join de ambos hilos automaticamente

    println!("datos sigue vivo: {datos:?}");   // no se movio, solo se presto
}
