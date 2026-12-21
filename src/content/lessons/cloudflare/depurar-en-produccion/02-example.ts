export default {
  async fetch(request, env, ctx) {
    const rayId = request.headers.get("cf-ray") ?? "sin-ray";
    try {
      return await manejar(request, env);
    } catch (err) {
      // Registra el error ENTERO: la plataforma remapea su traza con el source map
      console.error({ evento: "fallo", rayId, err });
      // Decide con intencion: propagar (outcome error) o degradar con gracia
      return new Response("Algo salio mal", { status: 500 });
    }
  },
};
