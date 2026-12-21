// Reescritura en streaming en el borde. Sintaxis de Cloudflare Workers;
// otras plataformas tienen equivalentes.
export default {
  async fetch(peticion) {
    const respuesta = await fetch(peticion);   // sale de la cache del borde
    const nombre = leerNombreDeCookie(peticion);
    if (!nombre) return respuesta;

    return new HTMLRewriter()
      .on('#saludo', {
        element(el) {
          el.setInnerContent('Hola, ' + nombre);
          el.removeAttribute('hidden');
        },
      })
      .transform(respuesta);
  },
};
