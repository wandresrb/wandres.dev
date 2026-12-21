// proxy inverso: reescribe la ruta y reenvia al origen
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const destino = `https://origen.example.com${url.pathname}`;
    const arriba = await fetch(destino, request);
    const respuesta = new Response(arriba.body, arriba);
    respuesta.headers.set("X-Servido-Por", "mi-worker");
    return respuesta;
  },
};
