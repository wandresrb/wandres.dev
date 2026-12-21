use tokio::runtime::Handle;

fn desde_codigo_sincrono() {
    // Handle::current() solo funciona dentro del contexto de un runtime
    let handle = Handle::current();
    handle.spawn(async {
        // corre sobre el runtime aunque estemos en una funcion no async
    });
}
