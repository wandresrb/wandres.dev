// Uso directo del binding: funcional, pero inseguro y ruidoso.
unsafe {
    kernel::bindings::mutex_lock(ptr);
    // ...seccion critica...
    kernel::bindings::mutex_unlock(ptr);
}
