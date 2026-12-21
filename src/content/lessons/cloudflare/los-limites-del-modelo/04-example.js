export default {
  async fetch(request, env, ctx) {
    const origen = await fetch("https://ejemplo.com/archivo-grande");

    // MAL: acumula todo el archivo en memoria del isolate
    // const todo = await origen.arrayBuffer();

    // BIEN: reenvia el cuerpo como flujo, sin retenerlo entero
    return new Response(origen.body, {
      headers: { "content-type": "application/octet-stream" },
    });
  },
};
