export default {
  async fetch(request: Request): Promise<Response> {
    const metodo = request.method;                       // "GET", "POST"...
    const idioma = request.headers.get("Accept-Language");
    const cuerpo = metodo === "POST" ? await request.text() : null;
    return new Response(`Metodo ${metodo}, idioma ${idioma ?? "?"}`);
  },
};
