export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("metodo no permitido", { status: 405 });
    }
    const tipo = request.headers.get("Content-Type") ?? "";
    if (tipo.includes("application/json")) {
      const datos = await request.json();
      return Response.json({ recibido: datos });
    }
    if (tipo.includes("form")) {
      const form = await request.formData();
      return new Response(`campos: ${[...form.keys()].join(", ")}`);
    }
    return new Response("tipo no soportado", { status: 415 });
  },
};
