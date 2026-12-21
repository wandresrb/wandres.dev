use std::sync::Mutex;

let saldo = Mutex::new(100u64);      // el dato queda envuelto por el Mutex

{
    let mut guard = saldo.lock().unwrap();  // tomamos el turno
    *guard += 50;                           // acceso exclusivo via DerefMut
    println!("saldo interno: {}", *guard);
}                                            // fin de scope: Drop libera la cerradura

let total = *saldo.lock().unwrap();          // otro turno, ya liberado el anterior
