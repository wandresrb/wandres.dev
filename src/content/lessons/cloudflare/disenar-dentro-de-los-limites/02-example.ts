export default {
  async fetch(request, env): Promise<Response> {
    const trabajo = await request.json();
    // acepta rapido y encola: el usuario no espera al trabajo pesado
    await env.MI_COLA.send(trabajo);
    return new Response("aceptado", { status: 202 });
  },
};
