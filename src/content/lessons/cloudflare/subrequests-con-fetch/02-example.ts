export default {
  async fetch(request: Request): Promise<Response> {
    // fetch saliente: el Worker es el cliente de otro servidor
    const origen = await fetch("https://api.example.com/datos");
    const datos = await origen.json();
    return Response.json(datos);
  },
};
