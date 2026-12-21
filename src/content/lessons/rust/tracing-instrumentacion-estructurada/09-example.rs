#[instrument(skip(cliente), fields(usuario = %ctx.usuario_id))]
async fn consultar(cliente: &Cliente, ctx: &Contexto, id: u64) -> Vec<u8> {
    // skip(cliente): no intentes formatear un Cliente enorme como campo.
    // fields(...): añade campos calculados que los argumentos no dan.
    cliente.get(id).await
}
