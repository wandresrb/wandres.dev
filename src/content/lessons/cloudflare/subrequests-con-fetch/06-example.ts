export default {
  async fetch(request: Request): Promise<Response> {
    // agregar tres APIs en una sola respuesta
    const [perfil, pedidos, pagos] = await Promise.all([
      fetch("https://api.example.com/perfil").then((r) => r.json()),
      fetch("https://api.example.com/pedidos").then((r) => r.json()),
      fetch("https://api.example.com/pagos").then((r) => r.json()),
    ]);
    return Response.json({ perfil, pedidos, pagos });
  },
};
