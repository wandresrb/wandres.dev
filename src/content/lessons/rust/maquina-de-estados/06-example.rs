fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<String> {
    // Segun el estado actual, intenta avanzar:
    //  - hace poll del sub-future que esta esperando
    //  - si ese devuelve Pending, este future devuelve Pending
    //  - si devuelve Ready, guarda el valor y pasa al siguiente estado
    //  - cuando no quedan estados, devuelve Ready(saludo)
}
