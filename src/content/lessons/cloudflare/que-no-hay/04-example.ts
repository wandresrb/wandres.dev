// CORRECTO: solo estado recreable en el ambito global
const patron = /^[a-z0-9]+$/i; // compilar una vez por isolate esta bien

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // el estado que debe ser correcto vive en un binding, no en una variable
    const total = await env.KV.get("total");
    return new Response(total ?? "0");
  },
};
