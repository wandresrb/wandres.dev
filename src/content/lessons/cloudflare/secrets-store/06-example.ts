export default {
  async fetch(request, env) {
    // el binding NO es una cadena: es un handle que se resuelve async
    const stripeKey = await env.STRIPE_KEY.get();
    const cobro = await fetch("https://api.stripe.com/v1/charges", {
      method: "POST",
      headers: { authorization: `Bearer ${stripeKey}` },
    });
    return new Response("ok");
  },
} satisfies ExportedHandler<Env>;
