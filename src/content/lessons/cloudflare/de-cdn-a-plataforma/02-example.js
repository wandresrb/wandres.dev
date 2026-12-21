// El primer tipo de codigo que Cloudflare dejo ejecutar en su red:
// una funcion que intercepta cada peticion en el PoP mas cercano.
export default {
  async fetch(request) {
    return new Response("Hola desde el edge");
  },
};
