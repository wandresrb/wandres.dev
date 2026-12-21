// Deposito: reserva el objeto entero en los 128 MB compartidos del isolate.
const objeto = await env.MEDIA.get(clave);
const bytes = await objeto.arrayBuffer();
return new Response(transformar(bytes));

// Tuberia: los bytes atraviesan el Worker sin habitarlo.
const stream = (await env.MEDIA.get(clave)).body;
return new Response(stream.pipeThrough(new TransformStream(transformador)), {
  headers: { "content-type": "text/html; charset=utf-8" },
});
