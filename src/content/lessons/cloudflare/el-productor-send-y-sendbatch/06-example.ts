const mensajes = usuarios.map((u) => ({
  body: { tipo: "recordatorio", usuarioId: u.id },
}));

// hasta 100 mensajes por lote; trocea si tienes mas
for (let i = 0; i < mensajes.length; i += 100) {
  await env.PEDIDOS.sendBatch(mensajes.slice(i, i + 100));
}
