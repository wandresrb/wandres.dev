export default {
  async fetch(request, env, ctx): Promise<Response> {
    // productor de una cola: encola y sigue
    await env.MI_COLA.send({ tipo: 'email', a: 'ada@ejemplo.com' });

    // service binding: invoca a otro Worker sin salir a internet
    const respuesta = await env.AUTH.fetch(request);
    return respuesta;
  },
} satisfies ExportedHandler<Env>;
