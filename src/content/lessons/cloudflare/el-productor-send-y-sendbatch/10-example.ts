async fetch(request: Request, env: Env, ctx: ExecutionContext) {
  const pedido = await registrarPedido(request, env);
  try {
    await env.PEDIDOS.send({ tipo: "confirmar", pedidoId: pedido.id });
  } catch (e) {
    // el pedido ya existe: márcalo como pendiente de encolar y sigue
    await env.DB.prepare("UPDATE pedidos SET encolado = 0 WHERE id = ?")
      .bind(pedido.id)
      .run();
  }
  return Response.json({ id: pedido.id }, { status: 202 });
}
