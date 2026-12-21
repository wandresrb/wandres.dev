export default {
  async fetch(request: Request): Promise<Response> {
    return new Response("Hola desde el edge");
  },
};
