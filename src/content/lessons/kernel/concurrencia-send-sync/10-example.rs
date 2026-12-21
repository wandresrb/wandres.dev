use core::cell::Cell;

// Cell da mutabilidad interior SIN sincronizacion: no es Sync.
struct Malo {
    contador: Cell<u64>,
}

// esta funcion solo acepta lo que se puede compartir entre hilos:
fn compartir_entre_hilos<T: Sync>(_dato: &T) {}

// compartir_entre_hilos(&malo);   // NO compila: Cell<u64> no es Sync

// Mutex<u64> SI es Sync porque serializa el acceso. Esto compila:
fn ok<T: Send>(dato: &Mutex<T>) { compartir_entre_hilos(dato); }
