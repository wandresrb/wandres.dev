export default {
  async fetch(request, env, ctx): Promise<Response> {
    // esto NO cuenta como CPU: es espera de red pura
    const datos = await fetch("https://api.lenta.example.com/informe");

    // esto SI cuenta: el procesador trabaja de verdad
    const texto = await datos.text();
    const filas = texto.split("\n").map((l) => l.split(","));
    const total = filas.reduce((acc, f) => acc + Number(f[3]), 0);

    return Response.json({ total });
  },
};
