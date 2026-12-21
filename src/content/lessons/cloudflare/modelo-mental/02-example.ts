// No es un servidor que arrancas y mantienes.
// Es una funcion que la plataforma llama por cada peticion.
export default {
  async fetch(request, env, ctx) {
    return new Response("Una invocacion, una respuesta");
  },
};
