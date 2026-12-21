await env.PEDIDOS.send(
  { tipo: "carrito-abandonado", carritoId },
  { delaySeconds: 3600 },
);
