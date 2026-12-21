export default {
  async fetch(request: Request): Promise<Response> {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    // arrancamos la produccion sin await: el cuerpo ya viaja
    (async () => {
      for (const fuente of fuentes) {
        const datos = await fuente();   // trabajo lento por trozo
        await writer.write(encoder.encode(datos));
      }
      await writer.close();
    })();

    return new Response(readable, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};
