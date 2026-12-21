// Prometo que MiCaja posee su dato en exclusiva, como Box:
// enviarla a otro hilo es tan seguro como enviar el T que contiene.
unsafe impl<T: Send> Send for MiCaja<T> {}
unsafe impl<T: Sync> Sync for MiCaja<T> {}
