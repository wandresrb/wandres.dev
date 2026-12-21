fn despachar_en_fondo<C>(cliente: C)
where
    C: ClienteApi + Send + 'static,
    C::consultar(..): Send, // ¡Return Type Notation!
{
    tokio::spawn(async move {
        cliente.consultar("status").await;
    });
}
