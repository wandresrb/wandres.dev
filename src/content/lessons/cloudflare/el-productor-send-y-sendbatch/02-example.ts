export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const pedido = await registrarPedido(request, env);
    await env.PEDIDOS.send({ tipo: "confirmar", pedidoId: pedido.id });
    return Response.json({ id: pedido.id }, { status: 202 });
  },
} satisfies ExportedHandler<Env>;
