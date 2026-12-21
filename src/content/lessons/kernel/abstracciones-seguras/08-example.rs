// Codigo de driver: ni un solo unsafe.
fn incrementar(contador: &Mutex<u32>) {
    let mut guard = contador.lock();   // toma el lock
    *guard += 1;                       // acceso exclusivo garantizado
}                                      // aqui Drop libera el lock, siempre
