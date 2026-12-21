export default {
  async fetch(request, env, ctx) {
    // Estos 200 ms de espera de red NO cuentan como CPU facturable:
    const datos = await fetch("https://api.ejemplo.com/lento");

    // Solo esto, el trabajo real de CPU, entra en la factura:
    const json = await datos.json();
    return Response.json({ total: json.items.length });
  },
};
