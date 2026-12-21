// en vez de importar el generador de PDF arriba y cargarlo siempre,
// lo traes solo cuando la ruta que lo usa se pide de verdad
export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/informe.pdf") {
      const { generarPdf } = await import("./pdf.ts");
      return generarPdf(env);
    }
    return new Response("ok");
  },
};
