use std::ptr::NonNull;

// Un contenedor que posee en exclusiva su asignacion en el heap.
struct MiCaja<T> {
    ptr: NonNull<T>, // contiene un puntero crudo: el compilador lo hace !Send
}
