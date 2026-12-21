const flujo = await env.AI.run(modelo, { messages, stream: true });

let completo = "";
const espia = new TransformStream({
  transform(trozo, controller) {
    completo += new TextDecoder().decode(trozo, { stream: true });
    controller.enqueue(trozo);          // se reenvia intacto, sin retenerlo
  },
  flush() {
    // el flujo ya se cerro para el cliente; el registro va en segundo plano
    ctx.waitUntil(env.HISTORIAL.put(clave, completo));
  },
});

return new Response(flujo.pipeThrough(espia), {
  headers: { "content-type": "text/event-stream", "cache-control": "no-cache" },
});
