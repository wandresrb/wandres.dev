import { env } from 'cloudflare:workers';

// se lee al arrancar el isolate, antes de cualquier peticion
const nivelLog = env.NIVEL_LOG ?? 'info';

export default {
  async fetch(request, env, ctx): Promise<Response> {
    return new Response(`Nivel de log: ${nivelLog}`);
  },
} satisfies ExportedHandler<Env>;
