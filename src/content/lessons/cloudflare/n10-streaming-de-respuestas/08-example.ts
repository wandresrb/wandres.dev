export default {
  async fetch(): Promise<Response> {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    (async () => {
      for (let paso = 0; paso <= 100; paso += 20) {
        await writer.write(encoder.encode(sse({ progreso: paso })));
      }
      await writer.close();
    })();

    return new Response(readable, {
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
      },
    });
  },
};
