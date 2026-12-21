import { AsyncLocalStorage } from "node:async_hooks";

const contexto = new AsyncLocalStorage<{ requestId: string }>();

export default {
  async fetch(request: Request): Promise<Response> {
    const requestId = crypto.randomUUID();
    return contexto.run({ requestId }, async () => {
      // en cualquier función de aquí abajo: contexto.getStore()?.requestId
      return new Response(requestId);
    });
  },
};
