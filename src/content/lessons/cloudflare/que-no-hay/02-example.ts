// ANTIPATRON: este contador no es fiable
let visitas = 0;

export default {
  async fetch(): Promise<Response> {
    visitas++; // se reinicia al reciclar el isolate y difiere entre ubicaciones
    return new Response(String(visitas));
  },
};
