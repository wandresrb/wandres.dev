export default {
  async fetch(request, env) {
    const previo = request.headers.get("x-d1-bookmark") ?? "first-unconstrained";
    const session = env.DB.withSession(previo);

    const respuesta = await manejar(request, session);

    // devolver el marcador para la proxima peticion
    respuesta.headers.set("x-d1-bookmark", session.getBookmark() ?? "");
    return respuesta;
  },
};
