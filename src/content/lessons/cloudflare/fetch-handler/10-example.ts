export default {
  async fetch(request: Request): Promise<Response> {
    const datos = await fetch("https://api.example.com/hora");
    const cuerpo = await datos.text();
    return new Response(cuerpo);
  },
};
