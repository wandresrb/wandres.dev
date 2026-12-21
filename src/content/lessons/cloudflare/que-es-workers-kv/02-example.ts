export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    await env.MI_KV.put("saludo", "hola mundo"); // guardar
    const valor = await env.MI_KV.get("saludo");  // leer
    return new Response(valor ?? "vacio");
  },
};
