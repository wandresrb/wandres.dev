// wrangler.jsonc -> "workflows": [{ "name": "procesar-pedido",
//   "binding": "PROCESAR_PEDIDO", "class_name": "ProcesarPedido" }]

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const instancia = await env.PROCESAR_PEDIDO.create({
      params: { pedidoId: "A-1001" },
    });
    return Response.json({ id: instancia.id });
  },
};
