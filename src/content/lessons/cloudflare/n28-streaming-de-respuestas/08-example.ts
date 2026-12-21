const { readable, writable } = new TransformStream();
const writer = writable.getWriter();
const enc = new TextEncoder();
const evento = (tipo: string, datos: unknown) =>
  enc.encode("event: " + tipo + "\ndata: " + JSON.stringify(datos) + "\n\n");

(async () => {
  try {
    const fuentes = await buscarContexto(env, pregunta);   // recuperacion previa
    await writer.write(evento("fuentes", fuentes));        // sale antes del modelo

    const flujo = await env.AI.run(modelo, { messages, stream: true });
    await flujo.pipeTo(writable, { preventClose: true });   // tokens del modelo

    await writer.write(evento("fin", { ok: true }));
  } catch (error) {
    await writer.write(evento("error", { mensaje: String(error) }));
  } finally {
    await writer.close();
  }
})();

return new Response(readable, {
  headers: { "content-type": "text/event-stream", "cache-control": "no-cache" },
});
