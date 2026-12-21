// Correccion: ambos hilos adquieren SIEMPRE a antes que b.
let h1 = thread::spawn(move || {
    let _ga = a1.lock().unwrap();
    let _gb = b1.lock().unwrap();     // mismo orden
});
let h2 = thread::spawn(move || {
    let _ga = a2.lock().unwrap();     // a primero, tambien aqui
    let _gb = b2.lock().unwrap();
});
