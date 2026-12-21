export default {
  async fetch(request: Request): Promise<Response> {
    const acepta = request.headers.get("Accept") ?? "";
    const image: Record<string, unknown> = { fit: "scale-down", width: 1200 };

    if (acepta.includes("image/avif")) image.format = "avif";
    else if (acepta.includes("image/webp")) image.format = "webp";

    const url = new URL(request.url);
    const origen = `https://origen.ejemplo.com${url.pathname}`;
    const respuesta = await fetch(origen, { cf: { image } });

    const salida = new Response(respuesta.body, respuesta);
    salida.headers.append("Vary", "Accept");
    return salida;
  },
};
