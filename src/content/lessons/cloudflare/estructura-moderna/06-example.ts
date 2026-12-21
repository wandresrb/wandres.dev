export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // request: la peticion entrante
    // env:     tus bindings y variables
    // ctx:     el control del ciclo de vida
    return new Response("ok");
  },
};
