export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      return await manejar(req, env);
    } catch (err) {
      console.error(JSON.stringify({
        error: String(err),
        version: env.CF_VERSION.id,
        tag: env.CF_VERSION.tag,
      }));
      return new Response("error", { status: 500 });
    }
  },
};
