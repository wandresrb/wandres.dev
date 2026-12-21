await env.PEDIDOS.send({
  v: 2,
  tipo: "pedido.confirmado",
  pedidoId: pedido.id,
  ocurridoEn: new Date().toISOString(),
});
