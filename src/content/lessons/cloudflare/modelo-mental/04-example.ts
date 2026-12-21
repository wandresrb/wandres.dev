let contador = 0; // NO cuentes con esto entre peticiones

export default {
  async fetch(request, env, ctx) {
    contador++;
    // Puede valer 1, puede valer 50, puede reiniciarse.
    // No es una fuente de verdad.
    return new Response(`contador poco fiable: ${contador}`);
  },
};
