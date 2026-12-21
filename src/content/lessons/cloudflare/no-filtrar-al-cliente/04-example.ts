// Worker (SERVIDOR): el secreto no sale de aqui
export default {
  async fetch(request, env) {
    const cobro = await fetch("https://api.stripe.com/v1/charges", {
      method: "POST",
      headers: { authorization: `Bearer ${env.STRIPE_KEY}` },
    }).then((r) => r.json());
    return Response.json({ estado: cobro.status }); // solo el resultado
  },
} satisfies ExportedHandler<Env>;
