async fn transferir(a: &Cuenta, b: &Cuenta, monto: u64) {
    a.restar(monto).await;   // paso 1: el dinero sale de a
    // <-- si se cancela AQUI, el dinero se esfumo:
    //     restado de a, jamas sumado a b. Ningun Drop lo arregla.
    b.sumar(monto).await;    // paso 2: nunca corre si cancelaron antes
}
