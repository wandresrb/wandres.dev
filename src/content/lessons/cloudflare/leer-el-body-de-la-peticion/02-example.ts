export default {
  async fetch(request: Request): Promise<Response> {
    const texto = await request.text();
    // El flujo ya se agoto: la siguiente linea lanza una excepcion.
    const datos = await request.json();
    return new Response(texto);
  },
};
