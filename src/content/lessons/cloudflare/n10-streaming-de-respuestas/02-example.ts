const encoder = new TextEncoder();
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue(encoder.encode("primer trozo\n"));
    controller.enqueue(encoder.encode("segundo trozo\n"));
    controller.close();
  },
});

return new Response(stream, {
  headers: { "content-type": "text/plain; charset=utf-8" },
});
