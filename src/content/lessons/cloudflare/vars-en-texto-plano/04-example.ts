export default {
  async fetch(request, env, ctx) {
    const base = env.API_BASE;          // "https://api.tienda.example"
    const limite = env.MAX_ITEMS;       // 50, ya como numero
    return new Response(`entorno: ${env.ENTORNO}`);
  },
} satisfies ExportedHandler<Env>;
