export default {
  async fetch(request) {
    if (request.method !== "GET") {
      return new Response("Metodo no permitido", { status: 405 });
    }
    return new Response("Hola por GET");
  },
};
